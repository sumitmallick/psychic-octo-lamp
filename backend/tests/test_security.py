import jwt
import pytest

from app.security import create_access_token, decode_access_token, hash_password, verify_password


def test_hash_password_produces_different_hash_than_plaintext():
    hashed = hash_password("correct-horse-battery-staple")
    assert hashed != "correct-horse-battery-staple"


def test_verify_password_accepts_correct_password():
    hashed = hash_password("correct-horse-battery-staple")
    assert verify_password("correct-horse-battery-staple", hashed) is True


def test_verify_password_rejects_wrong_password():
    hashed = hash_password("correct-horse-battery-staple")
    assert verify_password("wrong-password", hashed) is False


def test_access_token_roundtrip_returns_original_subject():
    token = create_access_token(subject="42")
    payload = decode_access_token(token)
    assert payload["sub"] == "42"


def test_decode_access_token_rejects_garbage_token():
    with pytest.raises(jwt.PyJWTError):
        decode_access_token("not-a-real-token")
