

const userInput = document.querySelector("#user-name");
const searchButt = document.querySelector("#search-butt");
const statsContainer = document.querySelector(".stats-container");
const root = document.documentElement;
function validateUsername(username) {
    const regex = /^[a-zA-Z][a-zA-Z0-9_]{2,29}$/;
    ;
    if (!regex.test(username)) {
        console.log("Invalid username");
        return false;
    }
    console.log("Valid username");
    return true;
}
searchButt.addEventListener("click", () => {

    if (validateUsername(userInput.value)) {
        fetchDetals(userInput.value);
    }
    else {
        alert("Please Enter a valid username")
    }
})
userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        if (validateUsername(userInput.value)) {

            fetchDetals(userInput.value);

        }
        else {
            alert("Please enter a valid username");
        }
    }

})
async function fetchDetals(username) {
    try {
        searchButt.textContent = "Searching....";
        searchButt.disabled = true;
        const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
        const targetUrl = 'https://leetcode.com/graphql/';

        const myHeaders = new Headers();
        myHeaders.append("content-type", "application/json");

        const graphql = JSON.stringify({
            query: `
                query userSessionProgress($username: String!) {
                    allQuestionsCount {
                        difficulty
                        count
                    }
                    matchedUser(username: $username) {
                        submitStats {
                            acSubmissionNum {
                                difficulty
                                count
                                submissions
                            }
                            totalSubmissionNum {
                                difficulty
                                count
                                submissions
                            }
                        }
                    }
                }`,
            variables: { "username": `${username}` }
        });

        const requestOptions = {
            method: "POST",
            headers: myHeaders,
            body: graphql,
        };

        const response = await fetch(proxyUrl + targetUrl, requestOptions);

        if (!response.ok) {
            throw new Error("Unable to fetch user details from LeetCode");
        }

        const parsedData = await response.json();
        console.log("Success data:", parsedData);

        displayData(parsedData);

    } catch (err) {
        statsContainer.innerHTML = `<p style="color: red;">${err.message}</p>`;
    } finally {
        searchButt.textContent = "Search";
        searchButt.disabled = false;
    }
}
function displayProgress(Esolved, Etotal, Msolved, Mtotal, Hsolved, Htotal) {
    const result_para = document.createElement("p");
    result_para.innerHTML = `<p>Easy:${Esolved}/${Etotal}</p><p>Med:${Msolved}/${Mtotal}</p><p>Hard:${Hsolved}/${Htotal}</p>`;
    statsContainer.insertAdjacentElement("afterbegin", result_para);
}
function displayData(parsedData) {
    statsContainer.innerHTML = "";
    const totalQues = parsedData.data.allQuestionsCount[0].count;
    const totalEasyQues = parsedData.data.allQuestionsCount[1].count;
    const totalMediumQues = parsedData.data.allQuestionsCount[2].count;
    const totalHardQues = parsedData.data.allQuestionsCount[3].count;

    const solvedTotalQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[0].count;
    const solvedTotalEasyQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[1].count;
    const solvedTotalMediumQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[2].count;
    const solvedTotalHardQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[3].count;

    root.style.setProperty("--progressE", `${(solvedTotalEasyQues / totalEasyQues) * 100}%`);
    root.style.setProperty("--progressM", `${(solvedTotalMediumQues / totalMediumQues) * 100}%`);
    root.style.setProperty("--progressH", `${(solvedTotalHardQues / totalHardQues) * 100}%`);


    displayProgress(
        solvedTotalEasyQues,
        totalEasyQues,
        solvedTotalMediumQues,
        totalMediumQues,
        solvedTotalHardQues,
        totalHardQues
    );
}