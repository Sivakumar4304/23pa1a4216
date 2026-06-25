const axios = require("axios");
require("dotenv").config();

// Notification Priority
const PRIORITY = {
    Placement: 3,
    Result: 2,
    Event: 1,
};

async function fetchNotifications() {
    try {
        const response = await axios.get(process.env.API_URL, {
            headers: {
                Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
            },
        });

        return response.data.notifications || [];
    } catch (error) {
        console.error(
            "Failed to fetch notifications:",
            error.response?.data || error.message
        );
        return [];
    }
}

function sortNotifications(notifications, limit = 10) {
    return notifications
        .sort((a, b) => {
            const priorityDifference =
                (PRIORITY[b.Type] || 0) - (PRIORITY[a.Type] || 0);

            if (priorityDifference !== 0) {
                return priorityDifference;
            }

            return new Date(b.Timestamp) - new Date(a.Timestamp);
        })
        .slice(0, limit);
}

async function main() {
    const notifications = await fetchNotifications();

    if (notifications.length === 0) {
        console.log("No notifications found.");
        return;
    }

    const topNotifications = sortNotifications(notifications);

    console.log("\n===== Top Priority Notifications =====\n");

    console.table(
        topNotifications.map(({ ID, Type, Message, Timestamp }) => ({
            ID,
            Type,
            Message,
            Timestamp,
        }))
    );
}

main();