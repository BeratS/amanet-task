const postedDateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export function PostedTime({ dateTime }: { dateTime: string }) {
  return <time dateTime={dateTime}>{postedDateFormat.format(new Date(dateTime))}</time>;
}
