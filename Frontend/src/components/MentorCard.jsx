import React, { useState } from "react";
import { Card, Avatar, Tag, Button } from "antd";
import { HomeOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import mentorApi from "../apiManager/mentor";
import toast from "react-hot-toast";

const MentorCard = ({ mentor }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleMatch = async (e) => {
        e.stopPropagation();  // ❗ Prevent Card click from navigating
        setLoading(true);
        try {
            const res = await mentorApi.requestMatch(mentor._id, "I want to match with this mentor");
            toast.success(res.data.message || "Match request sent!");
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || "Failed to match with mentor");
        }
        setLoading(false);
    };

    return (
        <Card
            onClick={() => navigate(`/mentors/${mentor.username}`)}
            hoverable
            className="w-80 p-5 flex flex-col items-center shadow-md rounded-2xl transition transform hover:scale-105"
        >
            <div className="relative group w-40 h-40 rounded-full overflow-hidden shadow-md mb-3">
                <Avatar
                    size={160}
                    src={
                        mentor.profile?.profilePicture ||
                        `https://ui-avatars.com/api?name=${mentor.name}`
                    }
                    alt={`${mentor.name} avatar`}
                />
            </div>

            <h3 className="text-2xl font-bold text-gray-800">{mentor.name}</h3>

            <div className="flex items-center justify-center gap-x-2 mt-2 text-gray-600">
                <HomeOutlined className="text-yellow-600" />
                <span>{mentor.profile?.college || "College"}</span>
            </div>

            <div className="flex flex-wrap justify-center gap-2 mt-3">
                {mentor.profile?.tags?.map((tag, i) => (
                    <Tag color="gold" key={i}>{tag}</Tag>
                ))}
            </div>

            {/* ⭐ Match Button */}
            <Button
                type="primary"
                loading={loading}
                onClick={handleMatch}
                className="mt-4 bg-green-600 hover:bg-green-700 rounded-full"
            >
                Match with Mentor
            </Button>
        </Card>
    );
};

export default MentorCard;
