"""Plans a text message to every patient, a day before the appointment."""

from collections.abc import Callable, Iterable
from dataclasses import dataclass
from datetime import datetime, timedelta


@dataclass(frozen=True)
class Appointment:
    name: str
    phone: str
    starts_at: datetime


class Scheduler:
    """Keeps jobs until their time has come."""

    def __init__(self) -> None:
        self.jobs: list[tuple[datetime, Callable[[], None]]] = []

    def at(self, time: datetime, job: Callable[[], None]) -> None:
        self.jobs.append((time, job))

    def run_due(self, now: datetime) -> None:
        due = [job for time, job in self.jobs if time <= now]
        self.jobs = [(time, job) for time, job in self.jobs if time > now]
        for job in due:
            job()


def reminder(appointment: Appointment) -> str:
    # @probe writes "Writing to": appointment.name
    return f"Hi {appointment.name}, see you tomorrow at {appointment.starts_at:%H:%M}."


def plan_reminders(
    appointments: Iterable[Appointment],
    scheduler: Scheduler,
    send_text: Callable[[str, str], None],
) -> None:
    for appointment in appointments:
        day_before = appointment.starts_at - timedelta(days=1)
        # @probe planned "Planned for": (appointment.name, f"{day_before:%b %d, %H:%M}")
        scheduler.at(day_before, lambda: send_text(appointment.phone, reminder(appointment)))  # @fault
