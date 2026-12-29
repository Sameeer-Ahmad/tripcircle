import Image from "next/image";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-6 px-5 py-16">
      <p className="flex items-center gap-2 text-xl font-extrabold">
        <Image src="/logo-light.svg" alt="" width={56} height={44} />
        TripCircle
      </p>
      <h1 className="font-heading text-5xl font-extrabold sm:text-6xl">
        Plan group trips with your friends
      </h1>
      <p className="max-w-xl text-lg">
        Put every place on one map, sort them into days, and decide together.
      </p>
    </main>
  );
}
