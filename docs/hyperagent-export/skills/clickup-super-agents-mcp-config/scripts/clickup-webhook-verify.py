#!/usr/bin/env python3
"""Verify a ClickUp webhook signature using HMAC-SHA256.

ClickUp signs each webhook event with a shared secret (returned when the webhook
is created). This script verifies the signature from the incoming request headers
against the raw request body.

Requires: CLICKUP_WEBHOOK_SECRET (the secret returned when creating the webhook)

Usage:
  export CLICKUP_WEBHOOK_SECRET=your_secret_here
  python3 clickup-webhook-verify.py < raw_body.json

  (Pipe the raw request body via stdin. The script reads the 'X-Signature' header
   from the CLICKUP_SIGNATURE env var or assumes the body is a test payload.)

For a real server, see the inline example at the bottom of this script.
"""
import os
import sys
import json
import hashlib
import hmac


def verify_signature(raw_body: bytes, signature: str, secret: str) -> bool:
    """Verify HMAC-SHA256 signature of the raw body."""
    expected = hmac.new(
        secret.encode("utf-8"),
        raw_body,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


def main():
    secret = os.environ.get("CLICKUP_WEBHOOK_SECRET")
    if not secret:
        print(json.dumps({"error": "CLICKUP_WEBHOOK_SECRET not set"}))
        return

    # Read raw body from stdin
    raw_body = sys.stdin.buffer.read()
    if not raw_body:
        print(json.dumps({"error": "No body received on stdin"}))
        return

    # Try to extract signature from header env var (for testing)
    signature = os.environ.get("CLICKUP_SIGNATURE", "")

    if not signature:
        # If no signature provided, compute and display what the expected signature
        # would be, so users can compare with what ClickUp sent.
        computed = hmac.new(
            secret.encode("utf-8"),
            raw_body,
            hashlib.sha256,
        ).hexdigest()
        try:
            body_json = json.loads(raw_body)
        except Exception:
            body_json = None
        print(json.dumps({
            "status": "no_signature_provided",
            "expected_signature": computed,
            "body_preview": body_json if body_json else raw_body[:200].decode("utf-8", errors="replace"),
            "note": "Set CLICKUP_SIGNATURE env var to the X-Signature header value to verify."
        }, indent=2))
        return

    is_valid = verify_signature(raw_body, signature, secret)
    print(json.dumps({
        "valid": is_valid,
        "signature": signature,
    }))


# ─── Flask server example (for reference) ────────────────────────────────────
# from flask import Flask, request, abort
#
# app = Flask(__name__)
# WEBHOOK_SECRET = os.environ["CLICKUP_WEBHOOK_SECRET"]
#
# @app.route("/webhook", methods=["POST"])
# def clickup_webhook():
#     signature = request.headers.get("X-Signature", "")
#     raw_body = request.get_data()
#     if not verify_signature(raw_body, signature, WEBHOOK_SECRET):
#         abort(401)
#     event = request.json
#     # Process event: event["event"], event["task_id"], event["history_items"], etc.
#     return {"status": "ok"}, 200
#
# if __name__ == "__main__":
#     app.run(port=8000)

if __name__ == "__main__":
    main()