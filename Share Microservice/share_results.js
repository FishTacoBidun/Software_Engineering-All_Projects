//File: share_results.js
//Handles displaying shared level completion results

const SHARE_API_BASE_URL = 'http://localhost:3003/api';

// Get shareId from URL parameters
const urlParams = new URLSearchParams(window.location.search);
const shareId = urlParams.get('id');

const shareResultsMessage = document.getElementById('shareResultsMessage');
const shareBackButton = document.getElementById('shareBackButton');

//fetch and display shared results
async function loadShareResults() {
  if (!shareId) {
    shareResultsMessage.textContent = 'Invalid share link. No share ID provided.';
    return;
  }

  try {
    const response = await fetch(`${SHARE_API_BASE_URL}/share/${shareId}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        shareResultsMessage.textContent = 'This share link is invalid or has expired.';
      } else {
        shareResultsMessage.textContent = 'Error loading shared results. Please try again later.';
      }
      return;
    }

    const data = await response.json();
    
    //format the message
    const message = `Your friend beat level ${data.levelNum} in ${data.time} with ${data.health} health left.`;
    shareResultsMessage.textContent = message;
  } catch (error) {
    console.error('Error fetching share results:', error);
    shareResultsMessage.textContent = 'Error loading shared results. Please try again later.';
  }
}

//back button handler
shareBackButton.addEventListener('click', () => {
  window.location.href = 'index.html';
});

//load results on page load
loadShareResults();
