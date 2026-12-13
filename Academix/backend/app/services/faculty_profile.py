import json


def encode_string_list(values):
    if not values:
        return None
    if isinstance(values, str):
        return values.strip() or None
    if isinstance(values, list):
        clean = [str(item).strip() for item in values if str(item).strip()]
        return json.dumps(clean) if clean else None
    return None


def decode_string_list(raw):
    if not raw:
        return []
    try:
        data = json.loads(raw)
    except (TypeError, json.JSONDecodeError):
        return []
    return data if isinstance(data, list) else []


def normalize_faculty_record(row):
    if row is None:
        return None
    record = dict(row)
    record["subjects"] = decode_string_list(record.get("subjects"))
    record["classrooms"] = decode_string_list(record.get("classrooms"))
    record["is_class_mentor"] = bool(record.get("is_class_mentor"))
    return record