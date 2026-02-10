// Frontend/src/pages/MentorSchedule.jsx
import React, { useEffect, useState } from "react";
import AxiosInstances from "../apiManager";
import dayjs from "dayjs";
import toast from "react-hot-toast";

const MentorSchedule = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const res = await AxiosInstances.get("/mentor/bookings?status=accepted");
      setSessions(res.data || []);
    } catch (err) {
      console.error("fetchSchedule error:", err);
      toast.error(err?.response?.data?.message || "Could not load schedule");
      setSessions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
    // optional: poll every minute for updates
    // const id = setInterval(fetchSchedule, 60_000);
    // return () => clearInterval(id);
  }, []);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <h2 className="text-3xl font-bold mb-6">Schedule</h2>

      {loading ? (
        <p>Loading schedule...</p>
      ) : sessions.length ? (
        <div className="grid gap-4">
          {sessions.map((s) => (
            <div key={s._id} className="p-4 border rounded-md flex justify-between items-center">
              <div>
                <div className="font-semibold">{s.student?.name || s.student?.username}</div>
                <div className="text-sm text-gray-600">{s.student?.email}</div>
                <div className="text-sm mt-2">Notes: {s.notes || "—"}</div>
              </div>

              <div className="text-right">
                <div className="font-medium">{dayjs(s.sessionDate).format("DD MMM YYYY")}</div>
                <div className="text-sm text-gray-600">{dayjs(s.sessionDate).format("HH:mm")}</div>
                <div className="mt-2">
                  <span className="px-2 py-1 rounded bg-green-100 text-green-800 text-sm">{s.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No scheduled sessions.</p>
      )}
    </div>
  );
};

export default MentorSchedule;
