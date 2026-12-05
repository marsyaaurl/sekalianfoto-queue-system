import Image from "next/image"
import Link from "next/link"
import { connection } from "next/server"
import {
  ArrowDownIcon,
  ArrowRightIcon,
  BellRingIcon,
  CameraIcon,
  ClipboardListIcon,
  MapPinIcon,
} from "lucide-react"

import { BoothQrCard } from "@/components/landing/BoothQrCard"
import { buttonVariants } from "@/components/ui/button"
import { prisma } from "@/lib/prisma"
import { cn } from "@/lib/utils"

const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    title: "Pilih booth",
    description: "Lihat daftar booth dan pilih lokasi tempat kamu ingin antre.",
    icon: MapPinIcon,
  },
  {
    number: "02",
    title: "Daftar antrean",
    description: "Isi nama untuk mendaftar; nomor telepon boleh dikosongkan.",
    icon: ClipboardListIcon,
  },
  {
    number: "03",
    title: "Pantau giliranmu",
    description:
      "Lihat posisi dan estimasi waktu tunggu. Aktifkan notifikasi browser sebagai pengingat giliran.",
    icon: BellRingIcon,
  },
] as const

export default async function Home() {
  await connection()

  const booths = await prisma.booth.findMany({
    select: {
      id: true,
      name: true,
      branch: true,
    },
    orderBy: [{ branch: "asc" }, { name: "asc" }],
  })

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-sidebar-border bg-foreground/95 text-background shadow-sm backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
          <Image
            src="/logov2.png"
            alt="Sekalian Foto"
            width={140}
            height={32}
            priority
            className="h-9 w-auto object-contain"
          />
          <nav
            aria-label="Navigasi utama"
            className="flex items-center gap-4 sm:gap-6"
          >
            <Link
              href="#cara-kerja"
              className="hidden text-sm font-medium text-background/70 transition-colors hover:text-background sm:inline-flex"
            >
              Cara kerja
            </Link>
            <Link
              href="#pilih-booth"
              className="text-sm font-medium text-background/70 transition-colors hover:text-background"
            >
              Pilih booth
            </Link>
            <Link
              href="/auth/login"
              className="text-sm font-medium text-background/70 transition-colors hover:text-background"
            >
              Admin
            </Link>
          </nav>
        </div>
      </header>

      <section
        aria-labelledby="landing-title"
        className="overflow-hidden border-b bg-card"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 sm:py-20 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-sm font-semibold text-accent">
              <CameraIcon aria-hidden="true" className="size-4" />
              Sekalian Foto
            </p>
            <h1
              id="landing-title"
              className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl"
            >
              Waktunya foto,{" "}
              <span className="text-accent">antre dengan mudah.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Ambil nomor antrean secara online, lihat posisi dan estimasi
              giliranmu, lalu bersiap untuk sesi foto.
            </p>
            <Link
              href="#pilih-booth"
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-8 h-12 rounded-xl px-5",
              )}
            >
              Lihat pilihan booth
              <ArrowDownIcon aria-hidden="true" />
            </Link>
          </div>

          <div
            aria-hidden="true"
            className="relative mx-auto flex aspect-square w-full max-w-sm items-center justify-center"
          >
            <div className="absolute inset-8 rounded-full bg-secondary/70" />
            <div className="relative flex size-56 items-center justify-center rounded-full bg-foreground text-background shadow-xl sm:size-64">
              <CameraIcon className="size-24 stroke-[1.25] sm:size-28" />
            </div>
            <div className="absolute bottom-5 right-0 flex items-center gap-3 rounded-2xl border bg-background px-4 py-3 shadow-lg sm:right-1">
              <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <CameraIcon className="size-5" />
              </span>
              <span className="text-sm font-semibold">Sesi foto dimulai di sini</span>
            </div>
          </div>
        </div>
      </section>

      <section
        id="cara-kerja"
        aria-labelledby="how-it-works-title"
        className="scroll-mt-24"
      >
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2
              id="how-it-works-title"
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Cara kerja antrean
            </h2>
            <p className="mt-3 text-muted-foreground">
              Tiga langkah mudah untuk mulai menikmati sesi foto.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => {
              const StepIcon = step.icon

              return (
                <article
                  key={step.number}
                  className="rounded-2xl border bg-card p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-accent">
                      {step.number}
                    </span>
                    <StepIcon
                      aria-hidden="true"
                      className="size-5 text-muted-foreground"
                    />
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section
        id="pilih-booth"
        aria-labelledby="booths-title"
        className="scroll-mt-24 border-y bg-card"
      >
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <div className="mb-8 max-w-2xl">
            <h2
              id="booths-title"
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Pilih booth
            </h2>
            <p className="mt-3 text-muted-foreground">
              Scan QR code atau tekan tombol daftar untuk membuka form antrean
              booth pilihanmu.
            </p>
          </div>

          {booths.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {booths.map((booth) => (
                <BoothQrCard key={booth.id} booth={booth} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border bg-background px-5 py-8 text-center text-muted-foreground">
              Belum ada booth yang tersedia.
            </p>
          )}
        </div>
      </section>

      <section
        aria-labelledby="start-title"
        className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20"
      >
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-foreground px-6 py-10 text-background sm:flex-row sm:items-center sm:px-10">
          <div className="max-w-2xl">
            <h2 id="start-title" className="text-2xl font-bold sm:text-3xl">
              Siap mengambil nomor antrean?
            </h2>
            <p className="mt-2 text-background/70">
              Pilih booth dan mulai pendaftaran antreanmu.
            </p>
          </div>
          <Link
            href="#pilih-booth"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 shrink-0 rounded-xl",
            )}
          >
            Pilih booth
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        </div>
      </section>

      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Sekalian Foto · Sistem antrean booth</p>
          <Link
            href="/auth/login"
            className="font-medium transition-colors hover:text-foreground"
          >
            Masuk admin
          </Link>
        </div>
      </footer>
    </main>
  )
}
