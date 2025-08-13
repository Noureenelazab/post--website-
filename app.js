

let  postsContainer = document.getElementById('postsContainer');
let  searchInput = document.getElementById('searchInput');
let tagsContainer = document.getElementById('tagsContainer');


function showPosts(posts) {

  if (posts.length === 0) {
    postsContainer.innerHTML = '<p>No posts found.</p>';
    return;
  }
  

  let allPostsHTML = '';
  for (let i = 0; i < posts.length; i++) {
    let post = posts[i];
    
 
    let hashtagsHTML = '';
    if (post.tags) {
      for (let j = 0; j < post.tags.length; j++) {
        hashtagsHTML += `<span class="hashtag" onclick="loadTag('${post.tags[j]}')">#${post.tags[j]}</span>`;
      }
    }
    
 
    allPostsHTML += `
      <div class="post" id="post-${post.id}">
        <h2>${post.title}</h2>
        <p>${post.body}</p>
        
        <div class="post-tags">${hashtagsHTML}</div>
        
        <div class="post-stats">
          <div class="stat">
            <span class="like-btn">👍</span>
            <span class="count">${post.reactions?.likes }</span>
          </div>
          <div class="stat">
            <span class="dislike-btn">👎</span>
            <span class="count">${post.reactions?.dislikes}</span>
          </div>
          <div class="stat">
            <span class="views">👁️</span>
            <span class="count">${post.views}</span>
          </div>
        </div>
        
        <div class="comments" id="comments-${post.id}">Loading comments...</div>
      </div>
    `;
  }
  

  postsContainer.innerHTML = allPostsHTML;
  
  // Get comments for each post
  for (let i = 0; i < posts.length; i++) {
    let post = posts[i];
    getCommentsForPost(post.id);
  }
}


function getCommentsForPost(postId) {
  fetch(`https://dummyjson.com/posts/${postId}/comments`)
    .then(response => response.json())
    .then(data => {
      let commentsDiv = document.getElementById(`comments-${postId}`);
      if (commentsDiv) {
        if (data.comments.length > 0) {
          let commentsHTML = '';
          for (let i = 0; i < data.comments.length; i++) {
            const comment = data.comments[i];
            commentsHTML += `<p>💬 ${comment.body} - @${comment.user.username}</p>`;
          }
          commentsDiv.innerHTML = commentsHTML;
        } else {
          commentsDiv.innerHTML = '<p>No comments yet.</p>';
        }
      }
    })
    .catch(error => {
      let commentsDiv = document.getElementById(`comments-${postId}`);
      if (commentsDiv) commentsDiv.innerHTML = '<p>Failed to load comments.</p>';
    });
}


fetch('https://dummyjson.com/posts')
  .then(response => response.json())
  .then(data => showPosts(data.posts))
  .catch(error => postsContainer.innerHTML = '<p>Failed to load posts.</p>');


fetch('https://dummyjson.com/posts/tags')
  .then(response => response.json())
  .then(tagsData => {
    let tagsList = [];
    
    if (Array.isArray(tagsData)) {
      tagsList = tagsData;
    } else if (tagsData.tags && Array.isArray(tagsData.tags)) {
      tagsList = tagsData.tags;
    } else {
      tagsContainer.innerHTML = '<p>Unable to load tags.</p>';
      return;
    }
    

    let allTagsHTML = '';
    for (let i = 0; i < tagsList.length; i++) {
      let tag = tagsList[i];
      let tagName = typeof tag === 'string' ? tag : tag.name || tag.toString();
      allTagsHTML += `<button class="tag-btn" onclick="loadTag('${tagName}')">#${tagName}</button>`;
    }
    tagsContainer.innerHTML = allTagsHTML;
  })
  .catch(error => {
    tagsContainer.innerHTML = '<p>Failed to load tags.</p>';
  });


function loadTag(tag) {
  fetch(`https://dummyjson.com/posts/tag/${tag}`)
    .then(response => response.json())
    .then(data => showPosts(data.posts))
    .catch(error => postsContainer.innerHTML = '<p>Failed to load posts for this tag.</p>');
}


searchInput.addEventListener('input', function() {
  let  searchText = searchInput.value.trim();
  
  if (searchText === '') {
  
    fetch('https://dummyjson.com/posts')
      .then(response => response.json())
      .then(data => showPosts(data.posts));
  } else {
    fetch(`https://dummyjson.com/posts/search?q=${encodeURIComponent(searchText)}`)
      .then(response => response.json())
      .then(data => showPosts(data.posts))
      .catch(error => postsContainer.innerHTML = '<p>Search failed.</p>');
  }
});

