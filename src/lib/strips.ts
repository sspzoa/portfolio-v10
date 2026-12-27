export function stripStyles(count: number, active: number | null, share: number) {
  const narrow = active === null ? 100 / count : (100 - share) / (count - 1);
  let from = 0;
  return Array.from({ length: count }, (_, index) => {
    const to = from + (index === active ? share : narrow);
    const style = {
      "--from": `${from.toFixed(3)}%`,
      "--to": `${to.toFixed(3)}%`,
      "--center": ((from + to) / 2).toFixed(3),
    };
    from = to;
    return style;
  });
}
