"""A tiny in-memory stand-in for the Supabase client, so tests need no network and no keys.
It supports only the query calls SupabaseFunction actually uses. It does NOT emulate
Row Level Security: RLS lives in the database and has to be checked there."""
from types import SimpleNamespace

INT_COLUMNS = ("id", "restaurant_id")


class FakeQuery:
    def __init__(self, rows):
        self.rows = rows
        self.filters = []
        self.action = "select"
        self.payload = None
        self.columns = "*"

    def select(self, columns="*"):
        self.columns = columns
        return self

    def insert(self, payload):
        self.action, self.payload = "insert", payload
        return self

    def update(self, payload):
        self.action, self.payload = "update", payload
        return self

    def delete(self):
        self.action = "delete"
        return self

    def eq(self, column, value):
        self.filters.append(lambda row: str(row.get(column)) == str(value))
        return self

    def ilike(self, column, pattern):
        prefix = pattern.rstrip("%").lower()
        self.filters.append(lambda row: str(row.get(column, "")).lower().startswith(prefix))
        return self

    def execute(self):
        if self.action == "insert":
            row = dict(self.payload)
            row.setdefault("id", max((r["id"] for r in self.rows), default=0) + 1)
            for column in INT_COLUMNS:
                if column in row:
                    row[column] = int(row[column])  # the database casts these too
            self.rows.append(row)
            return SimpleNamespace(data=[dict(row)])

        matched = [r for r in self.rows if all(f(r) for f in self.filters)]
        if self.action == "update":
            for row in matched:
                row.update(self.payload)
        elif self.action == "delete":
            for row in matched:
                self.rows.remove(row)

        data = [dict(r) for r in matched]
        if self.action == "select" and self.columns != "*":
            wanted = [c.strip() for c in self.columns.split(",")]
            data = [{c: r.get(c) for c in wanted} for r in data]
        return SimpleNamespace(data=data)


class FakeSupabase:
    def __init__(self, restaurants=None, menu_items=None):
        self.tables = {
            "restaurants": [dict(r) for r in restaurants or []],
            "menu_items": [dict(i) for i in menu_items or []],
        }

    def table(self, name):
        return FakeQuery(self.tables.setdefault(name, []))

    def rpc(self, name, params):
        """Stands in for the use_ai_credit() database function (limit of 2 per database)."""
        assert name == "use_ai_credit"

        def execute():
            used = self.tables.setdefault("ai_usage", [])
            if len(used) >= 2:
                return SimpleNamespace(data=False)
            used.append({"id": len(used) + 1, "user_id": "00000000-0000-0000-0000-000000000001"})
            return SimpleNamespace(data=True)

        return SimpleNamespace(execute=execute)


def sample_data():
    """One ownerless demo restaurant with three clearly different dishes."""
    restaurants = [{"id": 1, "name": "Test Cafe", "user_id": None}]
    menu_items = [
        {"id": 1, "restaurant_id": 1, "name": "chicken karaage", "price": 8.5, "category_type": "food"},
        {"id": 2, "restaurant_id": 1, "name": "cola", "price": 3.0, "category_type": "drink"},
        {"id": 3, "restaurant_id": 1, "name": "cheesecake", "price": 5.0, "category_type": "dessert"},
    ]
    return restaurants, menu_items
