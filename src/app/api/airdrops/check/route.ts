import { NextResponse, type NextRequest } from "next/server";
import { buildWalletReport, isEvmAddress, MAX_WALLETS } from "@/lib/airdrops/check";

/** Отчёт всегда считается на живых данных — кэшировать его по адресу смысла нет. */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const raw =
    request.nextUrl.searchParams.get("addresses") ??
    request.nextUrl.searchParams.get("address") ??
    "";

  const addresses = raw
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);

  if (addresses.length === 0 || !addresses.every(isEvmAddress)) {
    return NextResponse.json(
      { error: "Нужен EVM-адрес вида 0x… из 42 символов" },
      { status: 400 },
    );
  }

  if (addresses.length > MAX_WALLETS) {
    return NextResponse.json(
      { error: `За один раз проверяем не больше ${MAX_WALLETS} кошельков` },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(await buildWalletReport(addresses));
  } catch {
    return NextResponse.json(
      { error: "Источники данных не ответили, попробуйте ещё раз" },
      { status: 503 },
    );
  }
}
