// Frontend/src/pages/StudentDashboard.jsx
// Frontend/src/pages/StudentDashboard.jsx
import React, { useEffect, useState } from "react";
import AxiosInstances from "../apiManager";
import { Tag, Divider } from "antd";
import dayjs from "dayjs";

const StudentDashboard = () => {
  const [upcoming, setUpcoming] = useState([]);
  const [past, setPast] = useState([]);
  const [matches, setMatches] = useState([]);
  const [payments, setPayments] = useState([]);
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);

  // ───────────────────────────────────────────
  // Fetch Student Dashboard Data
  // ───────────────────────────────────────────
  const fetchAll = async () => {
    setLoading(true);
    try {
      const [upRes, pastRes, matchRes, payRes, chatRes] = await Promise.all([
        AxiosInstances.get("/student/sessions?type=upcoming"),
        AxiosInstances.get("/student/sessions?type=past"),
        AxiosInstances.get("/student/matches"),
        AxiosInstances.get("/student/payments"),
        AxiosInstances.get("/student/chats"),
      ]);

      setUpcoming(upRes.data || []);
      setPast(pastRes.data || []);
      setMatches(matchRes.data || []);
      setPayments(payRes.data || []);
      setChats(chatRes.data || []);
    } catch (err) {
      console.error("Student dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // ───────────────────────────────────────────
  // Time Window Helper
  // ───────────────────────────────────────────
  const canStartSession = (sessionDate) => {
    if (!sessionDate) return false;
    const session = new Date(sessionDate);
    const now = new Date();

    const START_EARLY_MIN = 10; // student can start 10 min before
    const END_LATE_MIN = 30; // student can start until 30 min after

    const windowStart = new Date(session.getTime() - START_EARLY_MIN * 60000);
    const windowEnd = new Date(session.getTime() + END_LATE_MIN * 60000);

    return now >= windowStart && now <= windowEnd;
  };

  const startSession = async (bookingId) => {
    try {
      const res = await AxiosInstances.patch(`/bookings/${bookingId}/start`);
      alert("Session Started!");
      fetchAll(); // refresh dashboard
    } catch (err) {
      alert(err.response?.data?.message || "Cannot start session");
    }
  };

  // ───────────────────────────────────────────
  // Component Return
  // ───────────────────────────────────────────
  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <h2 className="text-3xl font-bold mb-6">Student Dashboard</h2>

      {/* ─────────────────────────────────────────── */}
      {/* Upcoming Sessions */}
      {/* ─────────────────────────────────────────── */}
      <section className="mb-10">
        <h3 className="text-2xl font-semibold mb-3">Upcoming Sessions</h3>

        {loading ? (
          <p>Loading...</p>
        ) : upcoming.length ? (
          upcoming.map((s) => {
            const sessionDate = new Date(s.sessionDate);

            const START_EARLY_MIN = 10;
            const END_LATE_MIN = 30;

            const windowStart = new Date(
              sessionDate.getTime() - START_EARLY_MIN * 60000
            );
            const windowEnd = new Date(
              sessionDate.getTime() + END_LATE_MIN * 60000
            );

            const canStart = canStartSession(s.sessionDate);

            return (
              <div key={s._id} className="p-4 mb-3 border rounded-md">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">
                      {s.mentor?.name || s.mentor?.username}
                    </div>
                    <div className="text-sm text-gray-600">
                      On: {dayjs(s.sessionDate).format("DD MMM YYYY, HH:mm")}
                    </div>
                  </div>

                  <div className="text-right">
                    <Tag
                      color={s.paymentStatus === "paid" ? "green" : "orange"}
                    >
                      {s.paymentStatus}
                    </Tag>
                    <div className="text-sm">₹{s.amount || 0}</div>

                    {/* Start Session Button */}
                    <button
                      className={`mt-2 px-4 py-2 rounded text-white ${
                        canStart
                          ? "bg-blue-600 hover:bg-blue-700"
                          : "bg-gray-400 cursor-not-allowed"
                      }`}
                      disabled={!canStart}
                      onClick={() => startSession(s._id)}
                    >
                      {canStart ? "Start Session" : "Waiting..."}
                    </button>

                    {!canStart && (
                      <p className="text-xs text-gray-500 mt-1">
                        You can start after:{" "}
                        {dayjs(windowStart).format("HH:mm")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-gray-500">No upcoming sessions</p>
        )}
      </section>

      <Divider />

      {/* ─────────────────────────────────────────── */}
      {/* Past Sessions */}
      {/* ─────────────────────────────────────────── */}
      <section className="mb-10">
        <h3 className="text-2xl font-semibold mb-3">Past Sessions</h3>
        {past.length ? (
          past.map((s) => (
            <div key={s._id} className="p-3 mb-2 border rounded-md">
              <div className="flex justify-between">
                <div>
                  <div className="font-medium">{s.mentor?.name}</div>
                  <div className="text-sm text-gray-600">
                    {dayjs(s.sessionDate).format("DD MMM YYYY, HH:mm")}
                  </div>
                </div>
                <div className="text-sm">{s.status}</div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No past sessions</p>
        )}
      </section>

      <Divider />

      {/* ─────────────────────────────────────────── */}
      {/* Matched Mentors */}
      {/* ─────────────────────────────────────────── */}
      <section className="mb-10">
        <h3 className="text-2xl font-semibold mb-3">Matched Mentors</h3>
        {matches.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {matches.map((m) => (
              <div key={m._id} className="p-3 border rounded-md">
                <div className="font-semibold">{m.mentor?.name}</div>
                <div className="text-sm text-gray-600">
                  {m.mentor?.profile?.college}
                </div>
                <div className="mt-2">
                  {(m.mentor?.profile?.tags || []).map((t) => (
                    <Tag key={t} style={{ marginRight: 6 }}>
                      {t}
                    </Tag>
                  ))}
                </div>
                <div className="mt-2 text-sm">Status: {m.status}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No matches yet</p>
        )}
      </section>

      <Divider />

      {/* ─────────────────────────────────────────── */}
      {/* Payment History */}
      {/* ─────────────────────────────────────────── */}
      <section className="mb-10">
        <h3 className="text-2xl font-semibold mb-3">Payment History</h3>
        {payments.length ? (
          payments.map((p) => (
            <div key={p._id} className="p-3 mb-2 border rounded-md">
              <div className="flex justify-between">
                <div>
                  <div className="font-medium">
                    {p?.mentor?.name || "Mentor"}
                  </div>
                  <div className="text-sm text-gray-600">
                    Session: {dayjs(p.sessionDate).format("DD MMM YYYY")}
                  </div>
                </div>
                <div className="text-right">
                  <div>₹{p.amount || 0}</div>
                  <div className="text-sm">{p.paymentStatus}</div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No payments recorded</p>
        )}
      </section>

      <Divider />

      {/* ─────────────────────────────────────────── */}
      {/* Chat History */}
      {/* ─────────────────────────────────────────── */}
      <section className="mb-10">
        <h3 className="text-2xl font-semibold mb-3">Chat History</h3>
        {chats.length ? (
          chats.map((m) => (
            <div key={m._id} className="p-3 mb-2 border rounded-md">
              <div className="font-medium">{m.sender?.name}</div>
              <div className="text-sm text-gray-600">{m.text}</div>
              <div className="text-xs text-gray-400">
                {dayjs(m.createdAt).format("DD MMM YYYY HH:mm")}
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No chat messages</p>
        )}
      </section>
    </div>
  );
};

export default StudentDashboard;
