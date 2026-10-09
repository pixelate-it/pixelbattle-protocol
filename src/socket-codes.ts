/**
 * WebSocket close-code contract shared between pixelbattle-backend and
 * pixelbattle-frontend. Standard RFC 6455 codes with generic, spec-defined
 * meanings (1003, 1007, 1008, 1011, ...) aren't listed here - only codes
 * whose meaning is a private agreement between this app's client and
 * server, which previously lived as hand-duplicated numeric literals in
 * both repos and could silently drift out of sync (as happened when the
 * backend started sending 1000 for session rotation, colliding with the
 * frontend's pre-existing "duplicate session, don't reconnect" meaning for
 * that same code).
 *
 * Per the WebSocket spec, browser JS may only pass 1000 or a code in
 * 3000-4999 to its own `WebSocket.prototype.close()` call - any other code
 * throws. That range restriction only applies to what a browser can *send*
 * from its own script, not to what it can *receive* (a server has no such
 * restriction) - so codes the *client* closes itself with belong in
 * 4000-4099, while codes the *server* initiates use the RFC range where one
 * fits and 4100-4999 where none does (`TRY_AGAIN`: the RFC has no "refused,
 * retry, not your fault" that is not already taken here). The split at 4100
 * is what keeps the two from colliding.
 */
export const SocketCloseCode = {
    /** Server: this connection was superseded by a newer login for the
     * same user. The frontend does not reconnect on this code.
     *
     * Private, not 1000. 1000 is "normal closure", which anything between
     * the two ends may send - a proxy or tunnel closing cleanly when its
     * origin drops - and a client that read it as "another tab took over"
     * stayed down for good over an ordinary hiccup. */
    DUPLICATE_SESSION: 4101,
    /** Server: routine session-lifetime rotation (see the `rotation`
     * settings in the backend's websocket plugin). Expected and harmless -
     * the frontend reconnects immediately without surfacing an error. */
    SERVICE_RESTART: 1012,
    /** Server: this IP is in an escalating anti-abuse lockout. A
     * reconnect attempt will likely be rejected again until it expires. */
    LOCKED_OUT: 1013,
    /**
     * Server: the connection was refused or dropped for something the player
     * did not do - a proof of work that ran out of time, an address-wide
     * message rate shared by everybody behind one NAT, an operation backlog,
     * the per-address connection cap. Not a strike. The frontend reconnects
     * after a backoff.
     *
     * These used to close with a bare 1008, which is also what a real
     * protocol breach (a wrong nonce, a per-socket flood) closes with, and a
     * client cannot tell the two apart - so it treated every one as a breach
     * and stopped reconnecting. Above 4099 so it can never collide with a
     * code the client closes itself with (4000-4099).
     */
    TRY_AGAIN: 4100,

    /** Client: no pong/pixel ack received in time; the connection is
     * presumed dead and is closed (then reconnected) by the client itself. */
    CLIENT_ACK_TIMEOUT: 4000,
    /**
     * Client: the server refused an operation as unauthenticated while this
     * client holds a session it believes is valid.
     *
     * A connection's identity is fixed at the upgrade - the token is verified
     * once, when the socket opens - so a client whose access token expired
     * between page load and a reconnect stays unauthenticated for the life of
     * that socket, however fresh its cookie becomes afterwards. The only way
     * back is a new connection, which is what this code announces: the client
     * has refreshed its token and is reconnecting to present it. Expected and
     * harmless, like SERVICE_RESTART, and bounded by the client so a session
     * that cannot be recovered does not turn into a reconnect loop.
     */
    CLIENT_REAUTH: 4001,
    /** Client: failed to parse or solve the proof-of-work handshake. */
    CLIENT_POW_FAILED: 4008
} as const;

export type SocketCloseCode =
    (typeof SocketCloseCode)[keyof typeof SocketCloseCode];
