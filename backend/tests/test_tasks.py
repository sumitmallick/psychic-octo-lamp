def create_task(client, headers, title="Buy milk", description=None):
    payload = {"title": title}
    if description is not None:
        payload["description"] = description
    response = client.post("/api/tasks", json=payload, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


def test_create_task(client, auth_headers):
    response = client.post(
        "/api/tasks",
        json={"title": "Buy milk", "description": "2%"},
        headers=auth_headers,
    )

    assert response.status_code == 201
    body = response.json()
    assert body["title"] == "Buy milk"
    assert body["description"] == "2%"
    assert body["completed"] is False
    assert "id" in body


def test_create_task_rejects_empty_title(client, auth_headers):
    response = client.post("/api/tasks", json={"title": ""}, headers=auth_headers)

    assert response.status_code == 422


def test_create_task_requires_auth(client):
    response = client.post("/api/tasks", json={"title": "Buy milk"})

    assert response.status_code == 401


def test_list_tasks_empty(client, auth_headers):
    response = client.get("/api/tasks", headers=auth_headers)

    assert response.status_code == 200
    assert response.json() == []


def test_list_tasks_returns_newest_first(client, auth_headers):
    create_task(client, auth_headers, title="first")
    create_task(client, auth_headers, title="second")

    response = client.get("/api/tasks", headers=auth_headers)

    titles = [task["title"] for task in response.json()]
    assert titles == ["second", "first"]


def test_list_tasks_only_returns_own_tasks(client, auth_headers):
    create_task(client, auth_headers, title="mine")

    other_register = client.post(
        "/api/auth/register", json={"email": "other@example.com", "password": "password123"}
    )
    other_headers = {"Authorization": f"Bearer {other_register.json()['access_token']}"}
    create_task(client, other_headers, title="theirs")

    response = client.get("/api/tasks", headers=auth_headers)

    titles = [task["title"] for task in response.json()]
    assert titles == ["mine"]


def test_filter_tasks_by_completed(client, auth_headers):
    active_task = create_task(client, auth_headers, title="active")
    done_task = create_task(client, auth_headers, title="done")
    client.patch(f"/api/tasks/{done_task['id']}", json={"completed": True}, headers=auth_headers)

    active_response = client.get("/api/tasks?completed=false", headers=auth_headers)
    completed_response = client.get("/api/tasks?completed=true", headers=auth_headers)

    assert [t["id"] for t in active_response.json()] == [active_task["id"]]
    assert [t["id"] for t in completed_response.json()] == [done_task["id"]]


def test_mark_task_completed(client, auth_headers):
    task = create_task(client, auth_headers)

    response = client.patch(
        f"/api/tasks/{task['id']}", json={"completed": True}, headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["completed"] is True


def test_update_nonexistent_task_returns_404(client, auth_headers):
    response = client.patch("/api/tasks/999", json={"completed": True}, headers=auth_headers)

    assert response.status_code == 404


def test_delete_task(client, auth_headers):
    task = create_task(client, auth_headers)

    response = client.delete(f"/api/tasks/{task['id']}", headers=auth_headers)
    assert response.status_code == 204

    list_response = client.get("/api/tasks", headers=auth_headers)
    assert list_response.json() == []


def test_delete_nonexistent_task_returns_404(client, auth_headers):
    response = client.delete("/api/tasks/999", headers=auth_headers)

    assert response.status_code == 404


def test_cannot_access_other_users_task(client, auth_headers):
    task = create_task(client, auth_headers)

    other_register = client.post(
        "/api/auth/register", json={"email": "intruder@example.com", "password": "password123"}
    )
    other_headers = {"Authorization": f"Bearer {other_register.json()['access_token']}"}

    patch_response = client.patch(
        f"/api/tasks/{task['id']}", json={"completed": True}, headers=other_headers
    )
    delete_response = client.delete(f"/api/tasks/{task['id']}", headers=other_headers)

    assert patch_response.status_code == 404
    assert delete_response.status_code == 404
