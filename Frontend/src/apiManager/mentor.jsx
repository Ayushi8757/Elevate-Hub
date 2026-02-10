import AxiosInstances from "./index";

const getAllMentors = () => {
    return AxiosInstances.get('/mentor');
};

const getMentorsByUsername = (username) => {
    return AxiosInstances.get(`/mentor/${username}`);
};

// ⭐ NEW FUNCTION — Student requests mentorship
const requestMatch = (mentorId, message = "") => {
    return AxiosInstances.post(`/mentor/${mentorId}/match`, { message });
};

const mentorApi = {
    getAllMentors,
    getMentorsByUsername,
    requestMatch     // ⭐ Export the new function
};

export default mentorApi;
