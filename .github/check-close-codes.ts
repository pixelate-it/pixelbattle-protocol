import assert from "node:assert/strict";
import { SocketCloseCode } from "../index";

// Keep existing codes stable across rolling upgrades. Add new codes here too.
const published = {
    DUPLICATE_SESSION: 4101,
    SERVICE_RESTART: 1012,
    LOCKED_OUT: 1013,
    TRY_AGAIN: 4100,
    CLIENT_ACK_TIMEOUT: 4000,
    CLIENT_REAUTH: 4001,
    CLIENT_POW_FAILED: 4008,
};

assert.deepEqual(SocketCloseCode, published);
const values = Object.values(SocketCloseCode);
assert.equal(new Set(values).size, values.length, "Duplicate WebSocket close code");
for (const [name, code] of Object.entries(SocketCloseCode)) {
    assert.ok(Number.isInteger(code), name);
    assert.equal(code >= 4000 && code < 4100, name.startsWith("CLIENT_"), name);
}
