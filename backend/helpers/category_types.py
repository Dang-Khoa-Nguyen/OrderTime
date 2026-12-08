# Must match frontend/src/constants/categoryType.ts
CATEGORY_TYPES = ("food", "drink", "dessert")


def normalize_category_type(value):
    """Return a valid lowercase category_type, or None if it isn't one."""
    if value is None:
        return None
    value = str(value).strip().lower()
    return value if value in CATEGORY_TYPES else None
