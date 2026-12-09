#!/usr/bin/env bash
set -euo pipefail

KCADM="/opt/keycloak/bin/kcadm.sh"
SERVER_URL="http://keycloak:8080/auth"
ADMIN_USER="${KEYCLOAK_ADMIN:-admin}"
ADMIN_PASS="${KEYCLOAK_ADMIN_PASSWORD:-admin}"
REALM="EduJournal"
SSL_REQUIRED="${KEYCLOAK_SSL_REQUIRED:-none}"
PUBLIC_URL="${KEYCLOAK_PUBLIC_URL:-http://localhost}"
PUBLIC_URL="${PUBLIC_URL%/}"
EXTRA_HOSTS="${KEYCLOAK_EXTRA_HOSTS:-}"

echo "[keycloak-init] Authenticating kcadm against ${SERVER_URL}..."
"$KCADM" config credentials \
  --server "$SERVER_URL" \
  --realm master \
  --user "$ADMIN_USER" \
  --password "$ADMIN_PASS"

echo "[keycloak-init] Setting sslRequired=${SSL_REQUIRED} on master and ${REALM} realms..."
"$KCADM" update realms/master -s "sslRequired=${SSL_REQUIRED}"
"$KCADM" update "realms/${REALM}" -s "sslRequired=${SSL_REQUIRED}"

echo "[keycloak-init] Granting realm-admin role to service-account-platform-admin..."
"$KCADM" add-roles -r "$REALM" \
  --uusername service-account-platform-admin \
  --cclientid realm-management \
  --rolename realm-admin || true

echo "[keycloak-init] Enabling unmanagedAttributePolicy=ENABLED on ${REALM} user profile..."
PROFILE_JSON="$("$KCADM" get users/profile -r "$REALM")"
if printf '%s' "$PROFILE_JSON" | grep -q '"unmanagedAttributePolicy"'; then
  printf '%s' "$PROFILE_JSON" | sed -E 's/"unmanagedAttributePolicy"[[:space:]]*:[[:space:]]*"[^"]*"/"unmanagedAttributePolicy":"ENABLED"/' > /tmp/profile.json
else
  printf '%s' "${PROFILE_JSON/\{/\{\"unmanagedAttributePolicy\":\"ENABLED\",}" > /tmp/profile.json
fi
"$KCADM" update users/profile -r "$REALM" -f /tmp/profile.json

echo "[keycloak-init] Ensuring platform-frontend client has rootUrl and baseUrl (${PUBLIC_URL})..."
FRONTEND_CLIENT_UUID="$("$KCADM" get clients -r "$REALM" -q clientId=platform-frontend --fields id --format csv --noquotes | tr -d '\r\n')"
if [ -n "$FRONTEND_CLIENT_UUID" ]; then
  if [ "$PUBLIC_URL" != "http://localhost" ]; then
    REDIRECT_URIS_JSON="[\"${PUBLIC_URL}/*\""
    if [ -n "$EXTRA_HOSTS" ]; then
      OLD_IFS="$IFS"
      IFS=','
      for raw_host in $EXTRA_HOSTS; do
        host="$(printf '%s' "$raw_host" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e 's:/*$::')"
        if [ -n "$host" ]; then
          REDIRECT_URIS_JSON="${REDIRECT_URIS_JSON},\"${host}/*\""
        fi
      done
      IFS="$OLD_IFS"
    fi
    REDIRECT_URIS_JSON="${REDIRECT_URIS_JSON}]"

    "$KCADM" update "clients/${FRONTEND_CLIENT_UUID}" -r "$REALM" \
      -s "rootUrl=${PUBLIC_URL}" \
      -s 'baseUrl=/da' \
      -s "redirectUris=${REDIRECT_URIS_JSON}" \
      -s 'webOrigins=["+"]'
  else
    "$KCADM" update "clients/${FRONTEND_CLIENT_UUID}" -r "$REALM" \
      -s 'rootUrl=http://localhost' \
      -s 'baseUrl=/da'
  fi
fi

# Provision client secrets securely from Docker secrets (or env vars) when provided
FRONTEND_SECRET="${KEYCLOAK_CLIENT_SECRET:-}"
if [ -z "$FRONTEND_SECRET" ] && [ -r /run/secrets/keycloak_client_secret ]; then
  FRONTEND_SECRET="$(tr -d '\r\n' < /run/secrets/keycloak_client_secret)"
fi
if [ -n "$FRONTEND_CLIENT_UUID" ] && [ -n "$FRONTEND_SECRET" ]; then
  echo "[keycloak-init] Syncing platform-frontend client secret from runtime secret..."
  "$KCADM" update "clients/${FRONTEND_CLIENT_UUID}" -r "$REALM" -s "secret=${FRONTEND_SECRET}" >/dev/null
fi

ADMIN_CLIENT_UUID="$("$KCADM" get clients -r "$REALM" -q clientId=platform-admin --fields id --format csv --noquotes | tr -d '\r\n')"
ADMIN_CLIENT_SECRET="${KEYCLOAK_ADMIN_CLIENT_SECRET:-}"
if [ -z "$ADMIN_CLIENT_SECRET" ] && [ -r /run/secrets/keycloak_admin_client_secret ]; then
  ADMIN_CLIENT_SECRET="$(tr -d '\r\n' < /run/secrets/keycloak_admin_client_secret)"
fi
if [ -n "$ADMIN_CLIENT_UUID" ] && [ -n "$ADMIN_CLIENT_SECRET" ]; then
  echo "[keycloak-init] Syncing platform-admin client secret from runtime secret..."
  "$KCADM" update "clients/${ADMIN_CLIENT_UUID}" -r "$REALM" -s "secret=${ADMIN_CLIENT_SECRET}" >/dev/null
fi

echo "[keycloak-init] Keycloak IAM initialization complete."
