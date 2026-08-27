def test_register_creates_user_and_returns_token(client):
    response = client.post(
        "/api/auth/register", json={"email": "new@example.com", "password": "password123"}
    )

    assert response.status_code == 201
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]


def test_register_duplicate_email_fails(client):
    client.post("/api/auth/register", json={"email": "dup@example.com", "password": "password123"})

    response = client.post(
        "/api/auth/register", json={"email": "dup@example.com", "password": "password123"}
    )

    assert response.status_code == 409


def test_register_rejects_short_password(client):
    response = client.post(
        "/api/auth/register", json={"email": "short@example.com", "password": "short"}
    )

    assert response.status_code == 422


def test_login_success(client):
    client.post(
        "/api/auth/register", json={"email": "login@example.com", "password": "password123"}
    )

    response = client.post(
        "/api/auth/login", data={"username": "login@example.com", "password": "password123"}
    )

    assert response.status_code == 200
    assert response.json()["access_token"]


def test_login_wrong_password_fails(client):
    client.post(
        "/api/auth/register", json={"email": "wrong@example.com", "password": "password123"}
    )

    response = client.post(
        "/api/auth/login", data={"username": "wrong@example.com", "password": "nope-nope-nope"}
    )

    assert response.status_code == 401


def test_login_unknown_user_fails(client):
    response = client.post(
        "/api/auth/login", data={"username": "ghost@example.com", "password": "password123"}
    )

    assert response.status_code == 401


def test_me_returns_current_user(client, auth_headers):
    response = client.get("/api/auth/me", headers=auth_headers)

    assert response.status_code == 200
    assert response.json()["email"] == "user@example.com"


def test_me_requires_auth(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401


def test_me_rejects_invalid_token(client):
    response = client.get("/api/auth/me", headers={"Authorization": "Bearer garbage"})

    assert response.status_code == 401
