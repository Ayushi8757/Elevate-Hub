// Frontend/src/pages/BookedSession.jsx
import React, { useEffect, useState } from "react";
import AxiosInstances from "../apiManager"; // your axios instance
import toast from "react-hot-toast";
import dayjs from "dayjs";

const BookedSession = () => {
  const [upcoming, setUpcoming] = useState([]);
  const [past, setPast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorDetails, setErrorDetails] = useState(null);

  const fetchSessions = async () => {
    setLoading(true);
    setErrorDetails(null);

    try {
      const [upRes, pastRes] = await Promise.allSettled([
        AxiosInstances.get("/student/sessions?type=upcoming"),
        AxiosInstances.get("/student/sessions?type=past"),
      ]);

      // upcoming
      if (upRes.status === "fulfilled") {
        setUpcoming(Array.isArray(upRes.value.data) ? upRes.value.data : []);
      } else {
        console.error("Upcoming fetch error full:", upRes.reason);
        const r = upRes.reason?.response;
        setErrorDetails((prev) => ({ ...prev, upcoming: r?.data || r?.statusText || String(upRes.reason) }));
        toast.error("Something went wrong fetching upcoming sessions");
      }

      // past
      if (pastRes.status === "fulfilled") {
        setPast(Array.isArray(pastRes.value.data) ? pastRes.value.data : []);
      } else {
        console.error("Past fetch error full:", pastRes.reason);
        const r = pastRes.reason?.response;
        setErrorDetails((prev) => ({ ...prev, past: r?.data || r?.statusText || String(pastRes.reason) }));
        toast.error("Something went wrong fetching past sessions");
      }
    } catch (err) {
      console.error("Unexpected error in fetchSessions:", err);
      setErrorDetails({ unexpected: err.message || String(err) });
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <h2 className="text-3xl font-bold mb-6">Your Booked Sessions</h2>

      {loading ? (
        <p>Loading sessions…</p>
      ) : (
        <>
          <section className="mb-8">
            <h3 className="text-xl font-semibold mb-3">Upcoming</h3>
            {upcoming.length ? (
              upcoming.map((s) => (
                <div key={s._id} className="p-3 mb-2 border rounded flex justify-between">
                  <div>
                    <div className="font-semibold">{s.mentor?.name || s.mentor?.username}</div>
                    <div className="text-sm text-gray-600">{s.mentor?.profile?.college}</div>
                    <div className="text-sm mt-1">Notes: {s.notes || "—"}</div>
                  </div>
                  <div className="text-right">
                    <div>{dayjs(s.sessionDate).format("DD MMM YYYY")}</div>
                    <div className="text-sm text-gray-600">{dayjs(s.sessionDate).format("HH:mm")}</div>
                    <div className="text-sm mt-1">{s.status}</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No upcoming sessions</p>
            )}
          </section>

          <section className="mb-8">
            <h3 className="text-xl font-semibold mb-3">Past</h3>
            {past.length ? (
              past.map((s) => (
                <div key={s._id} className="p-3 mb-2 border rounded flex justify-between">
                  <div>
                    <div className="font-semibold">{s.mentor?.name || s.mentor?.username}</div>
                    <div className="text-sm text-gray-600">{s.mentor?.profile?.college}</div>
                  </div>
                  <div className="text-right">
                    <div>{dayjs(s.sessionDate).format("DD MMM YYYY")}</div>
                    <div className="text-sm text-gray-600">{s.status}</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No past sessions</p>
            )}
          </section>
        </>
      )}

      {/* SHOW raw error details to help debugging (dev only) */}
      {errorDetails && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 text-sm text-red-800 rounded">
          <h4 className="font-semibold mb-2">Error details (for debugging)</h4>
          <pre style={{ whiteSpace: "pre-wrap", maxHeight: 300, overflow: "auto" }}>
            {JSON.stringify(errorDetails, null, 2)}
          </pre>
          <p className="text-xs text-gray-500 mt-2">If you need help, copy & paste the text above and paste it into the chat.</p>
        </div>
      )}
    </div>
  );
};

export default BookedSession;
