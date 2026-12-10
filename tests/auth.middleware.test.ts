import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { describe, it } from "node:test";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { createAuthenticate } from "../src/middleware/auth.middleware";

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});

const auth = createAuthenticate(publicKey);

function mockRes() {
  const out: { statusCode?: number; body?: unknown } = {};
  const res = {
    status(code: number) {
      out.statusCode = code;
      return this;
    },
    json(data: unknown) {
      out.body = data;
      return this;
    },
  } as unknown as Response;

  return { res, out };
}

describe("Teste do middleware de autenticação JWT (RS256)", () => {
  it("1. bloqueia (401) quando não envia Authorization", () => {
    const req = { headers: {} } as Request;
    const { res, out } = mockRes();
    let nextChamado = false;

    auth(req, res, (() => {
      nextChamado = true;
    }) as NextFunction);

    assert.equal(nextChamado, false);
    assert.equal(out.statusCode, 401);
  });

  it("2. bloqueia (401) quando não começa com Bearer", () => {
    const req = { headers: { authorization: "Token abc.def.ghi" } } as Request;
    const { res, out } = mockRes();
    let nextChamado = false;

    auth(req, res, (() => {
      nextChamado = true;
    }) as NextFunction);

    assert.equal(nextChamado, false);
    assert.equal(out.statusCode, 401);
  });

  it("3. bloqueia (401) quando o token está expirado", () => {
    const expiredToken = jwt.sign(
      { sub: "10", email: "user@teste.com", roles: ["USER"] },
      privateKey,
      { algorithm: "RS256", expiresIn: -10 },
    );

    const req = {
      headers: { authorization: `Bearer ${expiredToken}` },
    } as Request;
    const { res, out } = mockRes();
    let nextChamado = false;

    auth(req, res, (() => {
      nextChamado = true;
    }) as NextFunction);

    assert.equal(nextChamado, false);
    assert.equal(out.statusCode, 401);
  });

  it("4. bloqueia (401) quando foi assinado com outra chave privada", () => {
    const outraChave = generateKeyPairSync("rsa", {
      modulusLength: 2048,
      publicKeyEncoding: { type: "spki", format: "pem" },
      privateKeyEncoding: { type: "pkcs8", format: "pem" },
    });

    const tokenFalso = jwt.sign(
      { sub: "10", email: "user@teste.com", roles: ["USER"] },
      outraChave.privateKey,
      { algorithm: "RS256", expiresIn: "1h" },
    );

    const req = {
      headers: { authorization: `Bearer ${tokenFalso}` },
    } as Request;
    const { res, out } = mockRes();
    let nextChamado = false;

    auth(req, res, (() => {
      nextChamado = true;
    }) as NextFunction);

    assert.equal(nextChamado, false);
    assert.equal(out.statusCode, 401);
  });

  it("5. libera (chama next) e preenche req.user quando o token RS256 é válido", () => {
    const tokenValido = jwt.sign(
      { sub: "10", email: "user@teste.com", roles: ["ROLE_USER"] },
      privateKey,
      { algorithm: "RS256", expiresIn: "1h" },
    );

    const req = {
      headers: { authorization: `Bearer ${tokenValido}` },
    } as Request;
    const { res, out } = mockRes();
    let nextChamado = false;

    auth(req, res, (() => {
      nextChamado = true;
    }) as NextFunction);

    assert.equal(nextChamado, true);
    assert.equal(out.statusCode, undefined);
    assert.equal(req.user?.sub, "10");
    assert.equal(req.user?.email, "user@teste.com");
  });
});
