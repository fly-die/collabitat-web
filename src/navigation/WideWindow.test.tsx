import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import { addDays } from "../meals/week";
import { todayIsoDate } from "../money/money-format";
import { createFakeHouseholdsServer } from "../test/fake-households-server";

const DAYS_AHEAD = 3;
const fullDayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

async function openHome(...flatmates: string[]) {
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "Start a household" }));
  type("Household name", "Langstrasse 12");
  type("Your name", "Mia");
  type("Email", "mia@example.com");
  type("Password", "correct horse battery");
  fireEvent.click(screen.getByRole("button", { name: "Create household" }));
  for (const name of flatmates) {
    fireEvent.click(await screen.findByRole("button", { name: "+ Add a flatmate" }));
    type("New flatmate's name", name);
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    await screen.findByRole("button", { name: `Remove ${name}` });
  }
  await screen.findByRole("heading", { level: 2, name: "Today" });
}

const rail = () => screen.getByRole("navigation", { name: "Main" });

async function addChore(title: string, firstDueOn = todayIsoDate()) {
  fireEvent.click(within(rail()).getByRole("button", { name: "Chores" }));
  fireEvent.click(await screen.findByRole("button", { name: "Add a chore" }));
  type("What needs doing?", title);
  type("First time", firstDueOn);
  fireEvent.click(screen.getByRole("button", { name: "Add chore" }));
  await screen.findByRole("button", { name: `Mark ${title} done` });
}

describe("on a computer", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/");
    vi.stubGlobal("fetch", vi.fn(createFakeHouseholdsServer().handle));
    // A window wide enough for the rail; nothing else about the device is asked about.
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("min-width"),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lays the next seven days out side by side, each with its chores and a way to plan dinner", async () => {
    await openHome();
    const inThreeDays = addDays(todayIsoDate(), DAYS_AHEAD);
    await addChore("Water the plants", inThreeDays);
    fireEvent.click(within(rail()).getByRole("button", { name: "Home" }));

    const days = within(await screen.findByRole("list", { name: "Next 7 days" })).getAllByRole("listitem");
    expect(days).toHaveLength(7);
    expect(days[0]).toHaveTextContent("Today");
    const dayName = fullDayFormat.format(new Date(`${inThreeDays}T00:00:00Z`));
    expect(within(screen.getByRole("listitem", { name: dayName })).getByRole("button", { name: "Water the plants" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: `Plan dinner for ${dayName}` }));
    expect(within(rail()).getByRole("button", { name: "Meals" })).toHaveAttribute("aria-current", "page");
  });

  it("keeps who lives here and Settings on the rail, in reach from every tab", async () => {
    await openHome("Lea");
    fireEvent.click(within(rail()).getByRole("button", { name: "Money" }));

    expect(within(rail()).getByRole("button", { name: "Flatmates" })).toBeInTheDocument();
    fireEvent.click(within(rail()).getByRole("button", { name: "Settings" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Settings" })).toBeInTheDocument();
  });

  it("shows next to the chores how the turns go on", async () => {
    await openHome("Lea");
    await addChore("Take out the trash");
    const turns = () =>
      within(screen.getByRole("list", { name: "Turns for Take out the trash" }))
        .getAllByRole("listitem")
        .map((member) => member.textContent);
    expect(turns()).toEqual(["You", "Lea"]);

    fireEvent.click(screen.getByRole("button", { name: "Mark Take out the trash done" }));
    expect(await screen.findByText("Lea's turn")).toBeInTheDocument();
    expect(turns()).toEqual(["Lea", "You"]);
  });
});
