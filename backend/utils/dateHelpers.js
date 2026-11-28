
const getTodayKey = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
};

const getDaysDifference = (startDate, todayKey) => {
  const startKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date(startDate));

  const start = new Date(`${startKey}T00:00:00Z`);
  const end = new Date(`${todayKey}T00:00:00Z`);

  return Math.floor(
    (end - start) / (1000 * 60 * 60 * 24)
  );
};

module.exports = {
  getTodayKey,
  getDaysDifference
};
