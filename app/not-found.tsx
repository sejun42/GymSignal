import Link from "next/link";

export default function NotFound() {
  return (
    <section className="px-5 py-12">
      <p className="text-sm font-semibold text-lift-red">404</p>
      <h1 className="mt-2 text-2xl font-black tracking-normal">팁을 찾을 수 없습니다</h1>
      <p className="mt-3 text-sm leading-6 text-zinc-600">
        삭제되었거나 아직 추출되지 않은 운동 팁입니다.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-11 items-center rounded-full bg-ink px-5 text-sm font-bold text-white"
      >
        피드로 돌아가기
      </Link>
    </section>
  );
}
