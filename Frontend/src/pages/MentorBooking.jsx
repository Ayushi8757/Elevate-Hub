// Frontend/src/pages/MentorBooking.jsx
import React, { useEffect, useState } from "react";
import AxiosInstances from "../apiManager";
import toast from "react-hot-toast";
import dayjs from "dayjs";
import { Modal, DatePicker, Button } from "antd";

/**
 * MentorBooking
 *
 * - Loads match requests (student -> mentor) from GET /match/requests
 * - Loads booking requests (student booked a session) from GET /mentor/bookings?status=booked
 * - Allow mentor to:
 *    * Accept match => PATCH /match/:matchId/handle { action: 'accept', sessionDate }
 *    * Reject match  => PATCH /match/:matchId/handle { action: 'reject' }
 *    * Accept booking (choose session datetime) => PATCH /mentor/bookings/:id/handle { action: 'accept', sessionDate }
 *    * Reject booking => PATCH /mentor/bookings/:id/handle { action: 'reject' }
 *
 * After actions we refresh lists.
 */

const MentorBooking = () => {
  const [matchRequests, setMatchRequests] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);

  // Modal / selection state (used both for match-accept scheduling and booking accept)
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null); // matchId or bookingId
  const [selectedType, setSelectedType] = useState(null); // "match" or "booking"
  const [selectedSessionDate, setSelectedSessionDate] = useState(null);
  const [handlingId, setHandlingId] = useState(null);

  // active tab
  const [activeTab, setActiveTab] = useState("bookings");

  // Fetch match requests (student -> mentor)
  const fetchMatchRequests = async () => {
    try {
      setLoadingMatches(true);
      const res = await AxiosInstances.get("/match/requests");
      setMatchRequests(res.data || []);
    } catch (err) {
      console.error("fetchMatchRequests error:", err);
      toast.error(err?.response?.data?.message || "Could not load match requests");
    } finally {
      setLoadingMatches(false);
    }
  };

  // Fetch booking requests (student booked a session)
  const fetchBookingRequests = async () => {
    try {
      setLoadingBookings(true);
      const res = await AxiosInstances.get("/mentor/bookings?status=booked");
      setBookingRequests(res.data || []);
    } catch (err) {
      console.error("fetchBookingRequests error:", err);
      toast.error(err?.response?.data?.message || "Could not load bookings");
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchMatchRequests();
    fetchBookingRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== Match handlers =====
  const handleMatchReject = async (matchId) => {
    try {
      setHandlingId(matchId);
      const res = await AxiosInstances.patch(`/match/${matchId}/handle`, { action: "reject" });
      toast.success(res.data?.message || "Match rejected");
      await fetchMatchRequests();
    } catch (err) {
      console.error("handleMatchReject error:", err);
      toast.error(err?.response?.data?.message || "Action failed");
    } finally {
      setHandlingId(null);
    }
  };

  // For accepting a match we need to schedule a session datetime.
  // Open modal for match accept:
  const openAcceptMatchModal = (matchId) => {
    setSelectedId(matchId);
    setSelectedType("match");
    setSelectedSessionDate(null);
    setAcceptModalOpen(true);
  };

  // Confirm match accept (calls PATCH /match/:id/handle { action: 'accept', sessionDate })
  const confirmAcceptMatch = async () => {
    if (!selectedSessionDate) {
      toast.error("Please pick a session date/time");
      return;
    }
    try {
      setHandlingId(selectedId);
      const payload = {
        action: "accept",
        sessionDate: selectedSessionDate.toISOString(),
      };
      const res = await AxiosInstances.patch(`/match/${selectedId}/handle`, payload);
      toast.success(res.data?.message || "Match accepted and booking created");
      setAcceptModalOpen(false);
      // Refresh both lists: matchRequests (should drop) and bookingRequests (may show booking)
      await fetchMatchRequests();
      await fetchBookingRequests();
    } catch (err) {
      console.error("confirmAcceptMatch error:", err);
      toast.error(err?.response?.data?.message || "Accept failed");
    } finally {
      setHandlingId(null);
    }
  };

  // ===== Booking handlers =====
  const openAcceptBookingModal = (bookingId) => {
    setSelectedId(bookingId);
    setSelectedType("booking");
    setSelectedSessionDate(null);
    setAcceptModalOpen(true);
  };

  const confirmAcceptBooking = async () => {
    if (!selectedSessionDate) {
      toast.error("Please pick a session date/time");
      return;
    }
    try {
      setHandlingId(selectedId);
      const payload = {
        action: "accept",
        sessionDate: selectedSessionDate.toISOString(),
      };
      const res = await AxiosInstances.patch(`/mentor/bookings/${selectedId}/handle`, payload);
      toast.success(res.data?.message || "Booking accepted");
      setAcceptModalOpen(false);
      await fetchBookingRequests();
    } catch (err) {
      console.error("confirmAcceptBooking error:", err);
      toast.error(err?.response?.data?.message || "Accept failed");
    } finally {
      setHandlingId(null);
    }
  };

  const handleRejectBooking = async (bookingId) => {
    try {
      setHandlingId(bookingId);
      const res = await AxiosInstances.patch(`/mentor/bookings/${bookingId}/handle`, { action: "reject" });
      toast.success(res.data?.message || "Booking rejected");
      await fetchBookingRequests();
    } catch (err) {
      console.error("handleRejectBooking error:", err);
      toast.error(err?.response?.data?.message || "Reject failed");
    } finally {
      setHandlingId(null);
    }
  };

  // ===== render helpers =====
  const renderMatchList = () => {
    if (loadingMatches) return <p>Loading match requests...</p>;
    if (!matchRequests.length) return <p>No match requests right now.</p>;

    return matchRequests.map((m) => (
      <div key={m._id} className="mb-4 p-4 border rounded flex justify-between items-start">
        <div>
          <div className="font-semibold">{m.student?.name || m.student?.username}</div>
          <div className="text-sm text-gray-600">{m.student?.email}</div>
          <div className="mt-2 text-sm">{m.message || "—"}</div>
          <div className="text-xs text-gray-400 mt-1">Requested: {dayjs(m.createdAt).format("DD MMM YYYY, HH:mm")}</div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => openAcceptMatchModal(m._id)}
            disabled={handlingId === m._id}
            className="px-4 py-2 bg-green-600 text-white rounded"
          >
            {handlingId === m._id ? "Processing..." : "Accept"}
          </button>

          <button
            onClick={() => handleMatchReject(m._id)}
            disabled={handlingId === m._id}
            className="px-4 py-2 bg-red-500 text-white rounded"
          >
            {handlingId === m._id ? "Processing..." : "Reject"}
          </button>
        </div>
      </div>
    ));
  };

  const renderBookingList = () => {
    if (loadingBookings) return <p>Loading booking requests...</p>;
    if (!bookingRequests.length) return <p>No booking requests right now.</p>;

    return bookingRequests.map((b) => (
      <div key={b._id} className="mb-4 p-4 border rounded flex justify-between items-start">
        <div>
          <div className="font-semibold">{b.student?.name || b.student?.username}</div>
          <div className="text-sm text-gray-600">{b.student?.email}</div>
          <div className="mt-2 text-sm">Notes: {b.notes || "—"}</div>
          <div className="text-xs text-gray-400 mt-1">Requested: {dayjs(b.createdAt).format("DD MMM YYYY, HH:mm")}</div>
          <div className="text-xs text-gray-500 mt-1">Amount: ₹{b.amount || 0} — Payment: {b.paymentStatus}</div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => openAcceptBookingModal(b._id)}
            disabled={handlingId === b._id}
            className="px-4 py-2 bg-green-600 text-white rounded"
          >
            Accept (pick time)
          </button>

          <button
            onClick={() => handleRejectBooking(b._id)}
            disabled={handlingId === b._id}
            className="px-4 py-2 bg-red-500 text-white rounded"
          >
            {handlingId === b._id ? "Processing..." : "Reject"}
          </button>
        </div>
      </div>
    ));
  };

  // Modal confirm handler (delegates based on selectedType)
  const handleConfirmFromModal = async () => {
    if (selectedType === "match") {
      await confirmAcceptMatch();
    } else if (selectedType === "booking") {
      await confirmAcceptBooking();
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <h2 className="text-3xl font-bold mb-6">Booking Requests</h2>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab("bookings")}
          className={`px-4 py-2 rounded ${activeTab === "bookings" ? "bg-green-600 text-white" : "bg-gray-100"}`}
        >
          Booking Requests
        </button>
        <button
          onClick={() => setActiveTab("matches")}
          className={`px-4 py-2 rounded ${activeTab === "matches" ? "bg-green-600 text-white" : "bg-gray-100"}`}
        >
          Match Requests
        </button>
      </div>

      <div>
        {activeTab === "bookings" ? renderBookingList() : renderMatchList()}
      </div>

      {/* Accept modal for booking/match - pick datetime */}
      <Modal
        title={selectedType === "match" ? "Schedule session for this match" : "Pick session date & time"}
        open={acceptModalOpen}
        onCancel={() => setAcceptModalOpen(false)}
        onOk={handleConfirmFromModal}
        okText="Confirm"
      >
        <DatePicker
          showTime={{ format: "HH:mm" }}
          format="YYYY-MM-DD HH:mm"
          value={selectedSessionDate ? dayjs(selectedSessionDate) : null}
          onChange={(val) => setSelectedSessionDate(val ? val.toDate() : null)}
          style={{ width: "100%" }}
        />
      </Modal>
    </div>
  );
};

export default MentorBooking;
