import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Icon } from "@/components/icons";
import { useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { detik, GERAK, pegas, PUDAR } from "@/lib/gerak";
import { SlotPicker, useSlots } from "@/components/SlotPicker";
import {
  AngkaGulir,
  Button,
  ButtonLink,
  Card,
  confirmDialog,
  Centang,
  EmptyState,
  FoodPhoto,
  Field,
  Input,
  Notice,
  PageHeader,
  segarkanJam,
  Stepper,
  Tabs,
  TandaPromo,
  TextArea,
  useNow,
} from "@/components/ui";
import { demo, getState, useDemo } from "@/demo/store";
import { MAX_QUANTITY, nextOpenSlot, NOTE_LIMIT, packagingFeeOf, promoAt, promoDiscount, promoJam, promoLabel, SERVICE_FEE, slotsFor } from "@/demo/rules";
import { addDays, clockLabel, dayLabel, wibDate } from "@/demo/time";
import type { Order, PayMethod } from "@/demo/types";
import { PilihMetode } from "@/features/metode-bayar";
import { QRIS } from "@/lib/metode";
import {
  cartMaxPrep,
  cartSubtotal,
  clearCart,
  forgetSlot,
  porsiMenu,
  recalledSlot,
  setQuantity,
  useCart,
} from "@/lib/cart";
import { errorCode, errorMessage } from "@/lib/errors";
import { rupiah } from "@/lib/format";
import { bunyi } from "@/lib/sound";

const HAPUS_BARIS = {
  opacity: 0,
  height: 0,
  paddingTop: 0,
  paddingBottom: 0,
  transition: {
    duration: detik(GERAK.sedang),
    ease: pegas,
    opacity: { duration: detik(GERAK.kilat), ease: PUDAR },
  },
};

export const Route = createFileRoute("/checkout")({
  component: Checkout,
});

// Jam pilihan yang bergeser ke jam berikutnya. `pastikan` berarti pergeseran terjadi tanpa diketuk pembeli
// (jam lewat batas siap atau penuh dipesan orang lain), jadi pembeli ditanya dulu sebelum membayar.
type Geser = { from: number; to: number; alasan: "penuh" | "lewat"; pastikan: boolean };

// Keranjang dan checkout dalam satu halaman, seperti GrabFood dan GoFood: isi pesanan bisa diubah di sini,
// lalu pilih jam ambil dan bayar. Satu langkah lebih sedikit daripada halaman keranjang terpisah.
function Checkout() {
  const navigate = useNavigate();
  const state = useDemo();
  const cart = useCart();
  const now = useNow(5_000);
  const today = wibDate(now);
  const tenant = state.tenants.find((t) => t.id === cart?.tenantId);

  const recalled = recalledSlot();
  // Tanpa jam pilihan dari beranda: hari ini kalau masih ada jam yang bisa dipilih, kalau sudah habis langsung besok.
  const [date, setDate] = useState(() => {
    if (recalled && (recalled.date === today || recalled.date === addDays(today, 1))) return recalled.date;
    const toko = state.tenants.find((t) => t.id === cart?.tenantId);
    if (!toko) return today;
    const adaHariIni = slotsFor(toko, state.orders, today, cartMaxPrep(cart), now).some((s) => s.status === "tersedia");
    return adaHariIni ? today : addDays(today, 1);
  });
  const [picked, setPicked] = useState<number | null>(null);
  const [offer, setOffer] = useState<Geser | null>(null);
  const [pickupName, setPickupName] = useState(state.profile.name);
  const [dining, setDining] = useState<Order["dining"]>("di_sini");
  const [cutlery, setCutlery] = useState(false);
  // Catatan terakhir untuk tenant ini terisi lagi (permintaan 57); cara makan (bawaan Makan di sini) dan alat makan tidak diingat.
  const catatanLama = cart ? state.profile.terakhir?.catatan?.[cart.tenantId] : undefined;
  const [note, setNote] = useState(catatanLama ?? "");
  const [method, setMethod] = useState<PayMethod>(() => state.profile.method ?? QRIS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const maxPrep = cartMaxPrep(cart);
  const slots = useSlots(tenant ?? state.tenants[0], date, maxPrep);
  const open = tenant ? slots.filter((s) => s.status === "tersedia") : [];
  // Jam dari tombol jam istirahat di beranda terpilih kalau masih ada, atau jam terdekat sesudahnya. Tanpa pilihan,
  // jam tercepat langsung terpilih supaya pembeli cukup mengubahnya kalau mau jam lain.
  const fromHome =
    recalled?.date === date
      ? open.find((s) => s.minutes >= Number(recalled.time))
      : undefined;
  // Tanpa jam dari beranda, jam ambil pesanan terakhir dipakai lagi kalau masih ada, atau jam terdekat sesudahnya.
  const jamLama = state.profile.terakhir?.jam;
  const dariTerakhir =
    !fromHome && jamLama !== undefined
      ? open.find((s) => s.minutes >= jamLama)
      : undefined;
  const pickedSlot =
    picked !== null ? slots.find((s) => s.minutes === picked) : undefined;
  const slot =
    (pickedSlot && picked !== null
      ? pickedSlot.status === "tersedia"
        ? pickedSlot
        : nextOpenSlot(slots, picked)
      : undefined) ??
    fromHome ??
    dariTerakhir ??
    open[0] ??
    null;
  // Jam yang terakhir tampil terpilih. Kalau jam itu tidak lagi tersedia dan pilihan pindah tanpa diketuk
  // pembeli, pergeseran itu dicatat supaya terlihat dan ditanyakan sebelum bayar.
  const [tampil, setTampil] = useState<{ date: string; minutes: number } | null>(null);
  if (slot && (tampil?.date !== date || tampil.minutes !== slot.minutes)) {
    const lama =
      tampil?.date === date
        ? slots.find((s) => s.minutes === tampil.minutes)
        : undefined;
    if (lama && lama.status !== "tersedia") {
      setOffer({
        from: lama.minutes,
        to: slot.minutes,
        alasan: lama.status === "penuh" ? "penuh" : "lewat",
        pastikan: true,
      });
    }
    setTampil({ date, minutes: slot.minutes });
  }
  const homeFull =
    picked === null && fromHome && recalled
      ? slots.find(
          (s) => s.minutes === Number(recalled.time) && s.status === "penuh",
        )
      : undefined;
  const shownOffer: Geser | null =
    offer && slot?.minutes === offer.to
      ? offer
      : homeFull && fromHome
        ? { from: homeFull.minutes, to: fromHome.minutes, alasan: "penuh", pastikan: false }
        : null;
  // Keterangan hanya muncul kalau jam terakhir benar-benar mengubah pilihan bawaan (bukan sekadar jam tercepat).
  const ketTerakhir =
    picked === null &&
    dariTerakhir &&
    jamLama !== undefined &&
    slot?.minutes === dariTerakhir.minutes &&
    (dariTerakhir.minutes === jamLama || dariTerakhir !== open[0])
      ? dariTerakhir.minutes === jamLama
        ? "Sama dengan jam pesanan terakhirmu."
        : `Jam pesanan terakhirmu, ${clockLabel(jamLama)}, ${slots.find((s) => s.minutes === jamLama)?.status === "penuh" ? "sudah penuh" : "tidak bisa dipilih"}. Jam terdekat sesudahnya sudah dipilih.`
      : null;
  const unpaid = state.orders.find(
    (o) => o.buyer === "pembeli" && o.status === "menunggu_bayar",
  );

  if (!cart || !tenant) {
    return (
      <>
        <PageHeader title="Keranjang" />
        <EmptyState
          title="Keranjang masih kosong"
          body="Pilih tenant, lalu tambahkan menu yang ingin kamu pesan."
          action={
            <ButtonLink to="/" variant="primary">
              Pilih tenant
            </ButtonLink>
          }
        />
      </>
    );
  }

  const soldOut = cart.lines.filter(
    (l) => !tenant.items.find((i) => i.id === l.menuItemId)?.available,
  );
  // Kartu yang baru dihapus dari lembar metode tidak bisa dipakai lagi, jadi kembali ke QRIS.
  const metode =
    method.kind === "card" && !(state.profile.cards ?? []).some((c) => c.id === method.cardId) ? QRIS : method;
  const subtotal = cartSubtotal(cart);
  // Biaya bungkus sekali per pesanan, hanya kalau memilih Bungkus (I2).
  const biayaBungkus = dining === "bungkus" ? packagingFeeOf(tenant) : 0;
  // Promo jam sepi mengikuti jam ambil terpilih, ditanggung penjual (I4).
  const promo = slot ? promoAt(tenant, slot.minutes) : null;
  const potongan = promo ? promoDiscount(promo, subtotal) : 0;
  const total = subtotal - potongan + SERVICE_FEE + biayaBungkus;
  const blocked = !slot || soldOut.length > 0 || !!unpaid || !!tenant.paused;
  const nameMissing = pickupName.trim() === "";
  const payLabel = tenant.paused
    ? "Tenant tutup sementara"
    : unpaid
      ? "Selesaikan pesanan sebelumnya"
      : soldOut.length > 0
        ? "Hapus menu yang habis"
        : !slot
          ? "Pilih jam dulu"
          : `Bayar ${rupiah(total)}`;

  async function submit() {
    if (!cart || !slot || !tenant) return;
    if (nameMissing) {
      setError("Isi nama pengambil dulu.");
      nameRef.current?.focus();
      return;
    }
    setError(null);
    let minutes = slot.minutes;
    let tanya = shownOffer?.pastikan ? shownOffer : null;
    // Diulang sampai jamnya pasti: selama dialog terbuka waktu tetap berjalan, jadi jam dicek lagi sesudahnya.
    for (;;) {
      // Layar menghitung ulang jam tiap 5 detik dan kuota bisa habis di tab lain, jadi pakai data saat ini juga.
      const data = getState();
      const toko = data.tenants.find((t) => t.id === tenant.id) ?? tenant;
      if (toko.paused) {
        setOffer(null);
        setError(`${toko.name} baru saja tutup sementara. Isi keranjang tetap tersimpan.`);
        return;
      }
      const fresh = slotsFor(toko, data.orders, date, maxPrep, Date.now());
      const kini = fresh.find((s) => s.minutes === minutes);
      if (kini?.status !== "tersedia") {
        segarkanJam();
        // Jam sesudahnya lebih dulu; kalau jam terakhir hari itu yang penuh, jam lebih awal yang masih ada.
        const next =
          nextOpenSlot(fresh, minutes) ??
          fresh.find((s) => s.status === "tersedia") ??
          null;
        if (!next) {
          setOffer(null);
          setPicked(null);
          setError(
            date === today
              ? `Jam ${clockLabel(minutes)} sudah tidak bisa dipilih, dan hari ini tidak ada jam lain lagi. Pilih jam besok.`
              : `Jam ${clockLabel(minutes)} sudah tidak bisa dipilih, dan tidak ada jam lain lagi.`,
          );
          return;
        }
        tanya = {
          from: minutes,
          to: next.minutes,
          alasan: kini?.status === "penuh" ? "penuh" : "lewat",
          pastikan: true,
        };
        setOffer(tanya);
        setPicked(next.minutes);
        minutes = next.minutes;
      }
      if (tanya) {
        const g = tanya;
        tanya = null;
        const ok = await confirmDialog(
          g.alasan === "penuh"
            ? `Jam ${clockLabel(g.from)} baru saja penuh dipesan orang lain.`
            : `Jam ${clockLabel(g.from)} terlalu mepet, pesananmu tidak sempat disiapkan.`,
          {
            title: `Pindah ke jam ${clockLabel(g.to)}?`,
            cancel: "Pilih jam lain",
            confirm: "Ya, pindah",
          },
        );
        if (!ok) {
          setOffer({ ...g, pastikan: false });
          document.getElementById("jam-ambil")?.scrollIntoView({
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "auto"
              : "smooth",
            block: "center",
          });
          return;
        }
        continue;
      }
      break;
    }
    setBusy(true);
    try {
      const orderId = demo.createOrder({
        tenantId: cart.tenantId,
        pickupDate: date,
        pickupMinutes: minutes,
        lines: cart.lines.map((l) => ({
          itemId: l.menuItemId,
          optionIds: l.optionIds,
          quantity: l.quantity,
        })),
        pickupName,
        dining,
        cutlery,
        note,
        method: metode,
      });
      clearCart();
      forgetSlot();
      bunyi.kirim();
      void navigate({ to: "/bayar/$orderId", params: { orderId } });
    } catch (e) {
      setError(errorMessage(e));
      if (errorCode(e) === "slot_closed") setPicked(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl lg:max-w-5xl">
      <PageHeader
        title="Checkout"
        description={`${tenant.name} · ${tenant.kiosk}`}
        back={{
          to: "/tenant/$slug",
          params: { slug: tenant.slug },
          label: `Kembali ke ${tenant.name}`,
        }}
      />

      {unpaid && (
        <Notice
          tone="warn"
          className="mb-4"
          title="Masih ada pesanan yang belum dibayar"
        >
          Satu pembeli hanya boleh punya satu pesanan yang menunggu bayar.{" "}
          <Link
            to="/bayar/$orderId"
            params={{ orderId: unpaid.id }}
            className="font-semibold underline underline-offset-4"
          >
            Bayar atau batalkan pesanan itu
          </Link>
        </Notice>
      )}
      {tenant.paused && (
        <Notice tone="warn" className="mb-4">
          {tenant.name} sedang tutup sementara. Isi keranjang tetap tersimpan,
          dan kamu bisa memesan lagi setelah tenant buka.
        </Notice>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        <div className="min-w-0 space-y-4">
          <Card>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Pesanan</h2>
              <Link
                to="/tenant/$slug"
                params={{ slug: tenant.slug }}
                className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent underline-offset-4 hover:underline"
              >
                <Icon name="tambah" size={16} />
                Tambah menu
              </Link>
            </div>
            <ul className="divide-y divide-line-soft">
              {/* Menu yang dihapus memudar lalu barisnya menyusut, jadi kartu dan isi di bawahnya ikut naik
                  perlahan, tidak melompat. */}
              <AnimatePresence initial={false}>
              {cart.lines.map((l) => {
                const gone = soldOut.includes(l);
                return (
                  <m.li
                    key={l.key}
                    exit={HAPUS_BARIS}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <FoodPhoto
                      src={tenant.items.find((i) => i.id === l.menuItemId)?.photo}
                      kecil
                      className="size-14 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{l.name}</p>
                      {l.optionLabels.length > 0 && (
                        <p className="text-sm text-muted">
                          {l.optionLabels.join(", ")}
                        </p>
                      )}
                      <p className="tabular text-sm">
                        <AngkaGulir teks={rupiah(l.unitPrice * l.quantity)} nilai={l.unitPrice * l.quantity} />
                      </p>
                      {gone && (
                        <p className="text-sm font-semibold text-danger">
                          Habis. Hapus menu ini untuk lanjut.
                        </p>
                      )}
                    </div>
                    {gone ? (
                      <Button
                        small
                        variant="danger"
                        icon={<Icon name="hapus" />}
                        onClick={() => {
                          setQuantity(l.key, 0);
                          bunyi.hapus();
                        }}
                      >
                        Hapus
                      </Button>
                    ) : (
                      <Stepper
                        value={l.quantity}
                        onChange={async (q) => {
                          if (
                            q === 0 &&
                            cart.lines.length === 1 &&
                            !(await confirmDialog(
                              "Hapus menu terakhir? Keranjang akan kosong.",
                            ))
                          )
                            return false;
                          setQuantity(l.key, q);
                        }}
                        max={MAX_QUANTITY - porsiMenu(cart, l.menuItemId, l.key)}
                        label={`Jumlah ${l.name}`}
                      />
                    )}
                  </m.li>
                );
              })}
              </AnimatePresence>
            </ul>
          </Card>

          <Card id="jam-ambil">
            <h2 className="mb-1 text-lg font-bold">Jam ambil</h2>
            <p className="mb-3 text-sm text-muted">
              Pesananmu disiapkan untuk jam ini. Tiap jam ambil hanya menerima {tenant.quota} pesanan, supaya dapur tidak kewalahan.
            </p>
            {tenant.promo?.active && (
              <p className="mb-3 text-sm">
                <TandaPromo>{promoLabel(tenant.promo)}</TandaPromo> Promo jam sepi untuk jam ambil {promoJam(tenant.promo)}.
              </p>
            )}
            <SlotPicker
              tenant={tenant}
              maxPrep={maxPrep}
              date={date}
              value={slot?.minutes ?? null}
              onPick={(d, minutes) => {
                setError(null);
                setDate(d);
                setPicked(minutes);
                setOffer(null);
              }}
            />
            {shownOffer && (
              <Notice tone="warn" className="mt-3">
                {shownOffer.alasan === "penuh"
                  ? `Jam ${clockLabel(shownOffer.from)} penuh. Jam ${shownOffer.to > shownOffer.from ? "berikutnya" : "lain"} yang masih ada, ${clockLabel(shownOffer.to)}, sudah dipilih.`
                  : `Jam ${clockLabel(shownOffer.from)} terlalu mepet, pesananmu tidak sempat disiapkan. Jam ${clockLabel(shownOffer.to)} sudah dipilih.`}
              </Notice>
            )}
            {!shownOffer && ketTerakhir && (
              <p className="mt-3 flex items-center gap-2 text-sm text-muted">
                <Icon name="ulang" size={16} className="shrink-0" />
                {ketTerakhir}
              </p>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-bold">Pengambilan</h2>
            <Field
              label="Nama pengambil"
              hint="Boleh nama teman yang mengambilkan. Penjual mencocokkan nama ini dan kode ambil."
              error={error && nameMissing ? "Isi nama pengambil." : null}
            >
              {(p) => (
                <Input
                  id={p.id}
                  ref={nameRef}
                  aria-describedby={p.describedBy}
                  invalid={p.invalid}
                  value={pickupName}
                  onChange={(e) => setPickupName(e.target.value)}
                  maxLength={40}
                  autoComplete="name"
                />
              )}
            </Field>
            <div>
              <p aria-hidden="true" className="mb-2 text-sm font-semibold">
                Makan di mana?
              </p>
              <Tabs
                peran="radio"
                penuh
                label="Makan di mana?"
                value={dining}
                onChange={setDining}
                items={[
                  { value: "di_sini", label: "Makan di sini" },
                  { value: "bungkus", label: "Bungkus" },
                ]}
              />
            </div>
            <Centang checked={cutlery} onChange={setCutlery} ikon="alat" judul="Minta alat makan" keterangan="Sendok dan garpu plastik" />
            <Field
              label="Catatan untuk penjual"
              optional
              hint={
                catatanLama && note === catatanLama
                  ? `Dari pesanan terakhirmu di tenant ini. Sisa ${NOTE_LIMIT - note.length} karakter`
                  : `Sisa ${NOTE_LIMIT - note.length} karakter`
              }
            >
              {(p) => (
                <TextArea
                  id={p.id}
                  aria-describedby={p.describedBy}
                  value={note}
                  onChange={(e) => setNote(e.target.value.slice(0, NOTE_LIMIT))}
                  maxLength={NOTE_LIMIT}
                  rows={2}
                />
              )}
            </Field>
          </Card>
        </div>

        <aside className="min-w-0 md:sticky md:top-28 md:self-start">
          <Card className="space-y-3">
            <h2 className="text-lg font-bold">Ringkasan</h2>
            {/* Di HP jam ambil sudah ada di bagian Jam ambil dan di bilah bayar bawah, jadi baris ini hanya untuk layar lebar. */}
            {slot && (
              <div className="flex items-center justify-between gap-3 max-md:hidden">
                <span className="text-sm">Ambil {dayLabel(date, today).toLowerCase()}</span>
                <span className="jam-lembut tabular rounded-xl px-3 py-1 font-display text-xl leading-tight font-extrabold">
                  <AngkaGulir teks={clockLabel(slot.minutes)} nilai={date === today ? slot.minutes : slot.minutes + 1440} />
                </span>
              </div>
            )}
            <dl className="space-y-1.5 border-t border-dashed border-line pt-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular">
                  <AngkaGulir teks={rupiah(subtotal)} nilai={subtotal} />
                </dd>
              </div>
              {potongan > 0 && promo && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Promo jam sepi ({promoLabel(promo)})</dt>
                  <dd className="tabular font-semibold text-ok">
                    <AngkaGulir teks={`\u2212${rupiah(potongan)}`} nilai={potongan} />
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Biaya layanan</dt>
                <dd className="tabular">{rupiah(SERVICE_FEE)}</dd>
              </div>
              {dining === "bungkus" && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Biaya bungkus</dt>
                  <dd className="tabular">{biayaBungkus === 0 ? "Gratis" : rupiah(biayaBungkus)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-3 border-t border-dashed border-line pt-3">
                <dt className="text-base font-semibold">Total</dt>
                <dd className="tabular text-2xl font-extrabold">
                  <AngkaGulir teks={rupiah(total)} nilai={total} />
                </dd>
              </div>
            </dl>
            <div className="hidden md:block">
              <PilihMetode value={metode} onPick={setMethod} />
            </div>
            {error && !nameMissing && (
              <Notice tone="error" className="max-md:hidden">
                {error}
              </Notice>
            )}
            <div className="hidden md:block">
              <Button
                variant="primary"
                full
                large
                className="kilau-tombol"
                icon={<Icon name="bayar" />}
                busy={busy}
                busyText="Memproses..."
                onClick={submit}
                disabled={blocked}
              >
                {payLabel}
              </Button>
            </div>
            <p className="text-xs text-muted">
              Bayar dalam 5 menit. Kalau lewat, pesanan batal otomatis dan jam
              ambilnya bisa dipilih orang lain.
            </p>
          </Card>
        </aside>
      </div>

      {/* Ruang setinggi tombol bayar yang menempel, supaya isi terakhir tidak tertutup di HP. */}
      <div
        aria-hidden="true"
        className={`${error && !nameMissing ? "h-[calc(14rem+env(safe-area-inset-bottom))]" : "h-[calc(9.5rem+env(safe-area-inset-bottom))]"} md:hidden`}
      />
      <div className="fixed inset-x-0 bottom-0 z-30 rounded-t-[1.75rem] bg-surface px-4 pt-3 pb-[calc(var(--dasar-bilah)-0.75rem)] shadow-[0_-1px_0_var(--c-line-soft),0_-8px_24px_-12px_rgb(26_33_43/0.18)] md:hidden">
        {/* Di HP ringkasan ada jauh di bawah, jadi galat bayar tampil di sini, dekat tombol yang baru diketuk. */}
        {error && !nameMissing && (
          <p role="alert" className="mx-auto mb-2 flex max-w-lg items-start gap-2 text-sm font-semibold text-danger">
            <Icon name="peringatan" size={18} className="mt-px shrink-0" />
            {error}
          </p>
        )}
        <div className="mx-auto max-w-lg border-b border-line-soft pb-2">
          <PilihMetode compact value={metode} onPick={setMethod} />
        </div>
        <div className="mx-auto flex max-w-lg items-center gap-3 pt-2.5 pb-3">
          {/* Jumlah bayar sudah tertulis di tombol, jadi sisi kiri menampilkan jam ambil yang dipilih. */}
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted">
              {slot ? `Ambil ${dayLabel(date, today).toLowerCase()}` : "Belum ada jam ambil"}
            </p>
            {slot && (
              <p className="tabular font-display text-2xl leading-tight font-bold">
                <AngkaGulir teks={clockLabel(slot.minutes)} nilai={date === today ? slot.minutes : slot.minutes + 1440} />
              </p>
            )}
          </div>
          <Button
            variant="primary"
            large
            icon={<Icon name="bayar" />}
            busy={busy}
            busyText="Memproses..."
            onClick={submit}
            disabled={blocked}
            className="kilau-tombol shrink-0"
          >
            {payLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
