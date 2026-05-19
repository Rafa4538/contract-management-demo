import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { signToken } from "@/lib/auth/jwt";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password)
      return NextResponse.json({ error: "Credenciales requeridas" }, { status: 400 });

    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user || !user.active)
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 401 });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid)
      return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role.name,
      departmentId: user.departmentId,
    });

    const response = NextResponse.json({
      ok: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role.name, roleLabel: user.role.label, departmentId: user.departmentId },
    });
    response.cookies.set("token", token, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 8, path: "/" });
    return response;
  } catch (e) {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("token");
  return response;
}
