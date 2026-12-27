"""Validate the build queue and print one bounded assignment. No writes."""
import argparse
from pathlib import Path
import re
import yaml

ROOT = Path(__file__).resolve().parents[1]
DESIGN = ROOT / "design"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validate(tasks):
    ids = {t["id"]: t for t in tasks}
    require(len(ids) == len(tasks) and ids, "Empty queue or duplicate IDs")
    # T checks are defined in design/evaluation.md, S checks in arcade/selector.md.
    checks = set(re.findall(r"^- (T\d+) ", (DESIGN / "evaluation.md").read_text(encoding="utf8"), re.M))
    checks |= set(re.findall(r"^\| (S\d+) \|", (ROOT / "arcade/selector.md").read_text(encoding="utf8"), re.M))
    seen = set()
    for task in tasks:
        key = task["id"]
        state = task["status"]
        require(state in ("pending", "active", "blocked", "done"), f"{key}: bad status")
        require(set(task["depends_on"]) <= seen, f"{key}: unknown, cyclic or out-of-order dependency")
        require(task["checks"] and set(task["checks"]) <= checks, f"{key}: invalid checks")
        for file in task["read"]:
            source = (DESIGN / file).resolve()
            require(source.is_relative_to(ROOT) and source.is_file(), f"{key}: missing input {file}")
        require(task["write"], f"{key}: missing scope")
        for folder in task["write"]:
            path = (ROOT / folder).resolve()
            require(ROOT / "platform" in path.parents, f"{key}: unsafe scope {folder}")
        if state in ("active", "done"):
            require(all(ids[d]["status"] == "done" for d in task["depends_on"]), f"{key}: prerequisites incomplete")
        if state == "blocked":
            require(task.get("reason"), f"{key}: missing blocker")
        if state == "done":
            report = (ROOT / task.get("evidence", "")).resolve()
            require(ROOT / "platform/evidence" in report.parents and report.is_file()
                    and report.suffix == ".md" and report.stat().st_size, f"{key}: missing report")
        seen.add(key)
    active = [t for t in tasks if t["status"] == "active"]
    require(len(active) <= 1, "Multiple active tasks")
    ready = [t for t in tasks if t["status"] == "pending"
             and all(ids[d]["status"] == "done" for d in t["depends_on"])]
    return active or sorted(ready, key=lambda t: t["id"] != "P11")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("task", nargs="?")
    args = parser.parse_args()
    try:
        tasks = yaml.safe_load((DESIGN / "tasks.yaml").read_text(encoding="utf8"))["tasks"]
        available = validate(tasks)
    except (ValueError, KeyError, TypeError, OSError, yaml.YAMLError) as exc:
        parser.error(str(exc))
    for t in tasks:
        if t["status"] == "blocked":
            print(t["id"], "blocked:", t["reason"])
    if args.task:
        available = [t for t in available if t["id"] == args.task]
        if not available:
            parser.error("Task unavailable. Check prerequisites, current assignment and status.")
    if not available:
        print("All done" if all(t["status"] == "done" for t in tasks) else "No ready work")
        return
    print("Read platform/README.md and design/evaluation.md. Inputs relative to design/.")
    print(yaml.safe_dump(available[0], sort_keys=False, allow_unicode=True))


if __name__ == "__main__":
    main()
