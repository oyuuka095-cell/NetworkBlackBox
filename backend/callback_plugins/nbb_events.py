"""Return narrowly scoped machine-readable events to the platform runner."""
import json
from ansible.plugins.callback import CallbackBase


class CallbackModule(CallbackBase):
    CALLBACK_VERSION = 2.0
    CALLBACK_TYPE = "stdout"
    CALLBACK_NAME = "nbb_events"

    def v2_playbook_on_task_start(self, task, is_conditional):
        self._display.display("NBB " + json.dumps({"task": task.name, "status": "running"}))

    def emit(self, result, status):
        data = result._result
        event = {
            "device": result._host.get_name(),
            "task": result._task.name,
            "status": status,
            "changed": bool(data.get("changed")),
        }
        if status == "ok":
            if "stdout" in data:
                event["stdout"] = data["stdout"]
            if "ansible_facts" in data:
                event["facts"] = {
                    key: value for key, value in data["ansible_facts"].items()
                    if key in ("ansible_net_hostname", "ansible_net_model", "ansible_net_version")
                }
        elif status in ("failed", "unreachable"):
            event["message"] = str(data.get("msg", ""))[:1200]
        self._display.display("NBB " + json.dumps(event))

    def v2_runner_on_ok(self, result):
        self.emit(result, "ok")

    def v2_runner_on_failed(self, result, ignore_errors=False):
        self.emit(result, "failed")

    def v2_runner_on_unreachable(self, result):
        self.emit(result, "unreachable")

    def v2_runner_on_skipped(self, result):
        self.emit(result, "skipped")

    def v2_playbook_on_stats(self, stats):
        self._display.display("NBB " + json.dumps({
            "recap": {host: stats.summarize(host) for host in stats.processed}
        }))
