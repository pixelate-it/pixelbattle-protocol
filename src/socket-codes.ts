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
 * 4000-4999, while codes the *server* initiates are free to use the wider
 * 1000-2999 range without colliding with that client-owned space.
 */
export const SocketCloseCode = {
    /** Server: this connection was superseded by a newer login for the
     * same user. The frontend does not reconnect on this code. */
    DUPLICATE_SESSION: 1000,
    /** Server: routine session-lifetime rotation (see the `rotation`
     * settings in the backend's websocket plugin). Expected and harmless -
     * the frontend reconnects immediately without surfacing an error. */
    SERVICE_RESTART: 1012,
    /** Server: this IP is in an escalating anti-abuse lockout. A
     * reconnect attempt will likely be rejected again until it expires. */
    LOCKED_OUT: 1013,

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
