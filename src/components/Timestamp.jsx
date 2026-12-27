const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
const exact = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export function Timestamp({ value }) {
  const date = new Date(value);
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 60_000),
  );
  let label = "Just now";
  if (minutes >= 1440 * 7) label = exact.format(date);
  else if (minutes >= 1440)
    label = relative.format(-Math.floor(minutes / 1440), "day");
  else if (minutes >= 60)
    label = relative.format(-Math.floor(minutes / 60), "hour");
  else if (minutes > 0) label = relative.format(-minutes, "minute");
  return (
    <time dateTime={value} title={exact.format(date)}>
      {label}
    </time>
  );
}
