"""Use only in the CI job's dedicated Xvfb session. Click actual Chrome toolbar controls."""
import subprocess
import time
import pyatspi


def walk(node, depth=0):
    if depth > 16:
        return
    try:
        if node.getRoleName() in ("document web", "document frame"):
            return
        yield node
        for child in node:
            yield from walk(child, depth + 1)
    except (RuntimeError, AttributeError):
        return


def click(label):
    for _ in range(20):
        buttons = []
        for node in walk(pyatspi.Registry.getDesktop(0)):
            try:
                if "button" not in node.getRoleName():
                    continue
                name = node.name or ""
                buttons.append(name[:48])
                if not (name == label or name.startswith(label + ",") or name.startswith(label + "\n")):
                    continue
                box = node.queryComponent().getExtents(pyatspi.DESKTOP_COORDS)
                if box.width <= 0 or box.x < 0:
                    continue
                subprocess.run(["xdotool", "mousemove", str(box.x + box.width // 2),
                                str(box.y + box.height // 2), "click", "1"], check=True)
                print("Clicked", name)
                return
            except (RuntimeError, AttributeError, NotImplementedError):
                continue
        time.sleep(.4)
    print("::error::Could not locate " + label + " in isolated browser toolbar. Buttons " + repr(buttons[:28]))
    raise SystemExit(1)


click("Extensions")
click("PaintX")
