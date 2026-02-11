import axios from 'axios';

/**
 * Fetch LeetCode user's recent submissions
 * Note: LeetCode doesn't have an official public API, so this uses GraphQL endpoint
 * @param {string} username - LeetCode username
 * @returns {Promise<Array>} Array of recent submissions
 */
export async function fetchLeetCodeSubmissions(username) {
    try {
        const query = `
      query recentAcSubmissions($username: String!, $limit: Int!) {
        recentAcSubmissionList(username: $username, limit: $limit) {
          id
          title
          titleSlug
          timestamp
        }
      }
    `;

        const response = await axios.post(
            'https://leetcode.com/graphql',
            {
                query,
                variables: {
                    username,
                    limit: 100, // Fetch last 100 submissions
                },
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Referer': 'https://leetcode.com',
                },
            }
        );

        if (response.data.errors) {
            console.error('LeetCode API error:', response.data.errors);
            return [];
        }

        const submissions = response.data.data?.recentAcSubmissionList || [];

        return submissions.map((sub) => ({
            external_id: sub.id,
            title: sub.title,
            url: `https://leetcode.com/problems/${sub.titleSlug}/`,
            platform: 'leetcode',
            difficulty: 'Unknown', // LeetCode API doesn't return difficulty in this endpoint
            timestamp: parseInt(sub.timestamp) * 1000, // Convert to milliseconds
        }));
    } catch (error) {
        console.error('Error fetching LeetCode submissions:', error.message);
        return [];
    }
}

/**
 * Fetch Codeforces user's recent submissions
 * @param {string} handle - Codeforces handle
 * @returns {Promise<Array>} Array of recent submissions
 */
export async function fetchCodeforcesSubmissions(handle) {
    try {
        console.log(`Fetching Codeforces for handle: ${handle}`);
        const response = await axios.get(
            `https://codeforces.com/api/user.status?handle=${handle}&from=1&count=500`
        );

        if (response.data.status !== 'OK') {
            console.error('Codeforces API error:', response.data.comment);
            return [];
        }

        const submissions = response.data.result || [];
        console.log(`Codeforces: Fetched ${submissions.length} total submissions`);

        // Filter only accepted submissions
        const acceptedSubmissions = submissions.filter((sub) => sub.verdict === 'OK');
        console.log(`Codeforces: ${acceptedSubmissions.length} accepted submissions`);

        return acceptedSubmissions.map((sub) => ({
            external_id: `${sub.problem.contestId}-${sub.problem.index}`,
            title: sub.problem.name,
            url: `https://codeforces.com/problemset/problem/${sub.problem.contestId}/${sub.problem.index}`,
            platform: 'codeforces',
            difficulty: sub.problem.rating ? `${sub.problem.rating}` : 'Unknown',
            timestamp: sub.creationTimeSeconds * 1000, // Convert to milliseconds
        }));
    } catch (error) {
        console.error('Error fetching Codeforces submissions:', error.message);
        return [];
    }
}

/**
 * Filter submissions for a specific date (IST)
 * @param {Array} submissions - Array of submissions
 * @param {Date} targetDate - Target date to filter
 * @returns {Array} Filtered submissions
 */
export function filterSubmissionsByDate(submissions, targetDate) {
    const istOffset = 5.5 * 60 * 60 * 1000;
    const targetDateIST = new Date(targetDate.getTime() + istOffset);

    const startOfDay = new Date(targetDateIST);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDateIST);
    endOfDay.setUTCHours(23, 59, 59, 999);

    return submissions.filter((sub) => {
        const subDateIST = new Date(sub.timestamp + istOffset);
        return subDateIST >= startOfDay && subDateIST <= endOfDay;
    });
}
