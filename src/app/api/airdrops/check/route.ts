import { NextResponse, type NextRequest } from "next/server";
import { buildWalletReport, isEvmAddress } from "@/lib/airdrops/check";

/** Отчёт всегда считается на живых данных — кэшировать его по адресу смысла нет. */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const address = request.nextUrl.searchParams.get("address")?.trim() ?? "";

  if (!isEvmAddress(address)) {
    return NextResponse.json(
      { error: "Нужен EVM-адрес вида 0x… из 42 символов" },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(await buildWalletReport(address));
  } catch {
    return NextResponse.json(
      { error: "Источники данных не ответили, попробуйте ещё раз" },
      { status: 503 },
    );
  }
}
