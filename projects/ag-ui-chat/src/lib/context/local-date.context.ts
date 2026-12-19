import { ChatContext } from '../service/context.service';

// Opt-in: lets the agent resolve "tomorrow" or "next Friday" in the user's time zone.
export function localDateContext(): ChatContext {
  return {
    description: `The user's current local date (YYYY-MM-DD) and time zone. Resolve relative dates such as "tomorrow" from this date, not from your training date.
For a month/day without a year, use the first valid occurrence on or after the requested or existing start date (or today if there is none).
Respect explicitly supplied years. Ask only when genuinely ambiguous.`,
    value: () => ({
      currentDate: new Date().toLocaleDateString('en-CA'),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }),
  };
}
