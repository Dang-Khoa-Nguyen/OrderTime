# The allowed menu categories. Must match frontend/src/constants/categoryType.ts
CATEGORY_TYPES = ("food", "drink", "dessert")


# ===== Validation =====
# Returns the value as a lowercase category_type, or None if it is not a known one.
def normalize_category_type(value):
    if value is None:
        return None
    value = str(value).strip().lower()
    return value if value in CATEGORY_TYPES else None
