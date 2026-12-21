window.demoSpec = {
 "openapi": "3.0.0",
 "info": {
  "title": "Blog Platform API",
  "version": "1.0.0",
  "description": "A blog/content platform with nested comments, tag filtering, full-text search, and an aggregation-based trending endpoint."
 },
 "components": {
  "securitySchemes": {
   "bearerAuth": {
    "type": "http",
    "scheme": "bearer",
    "bearerFormat": "JWT"
   }
  }
 },
 "paths": {
  "/api/posts/trending": {
   "get": {
    "summary": "Get the most-commented posts, ranked by an aggregation pipeline",
    "tags": [
     "Posts"
    ],
    "parameters": [
     {
      "in": "query",
      "name": "limit",
      "schema": {
       "type": "integer",
       "default": 5
      }
     }
    ],
    "responses": {
     "200": {
      "description": "Posts ranked by engagement"
     }
    }
   }
  },
  "/api/posts": {
   "get": {
    "summary": "List posts (paginated, filterable by tag, searchable by text)",
    "tags": [
     "Posts"
    ],
    "parameters": [
     {
      "in": "query",
      "name": "page",
      "schema": {
       "type": "integer",
       "default": 0
      }
     },
     {
      "in": "query",
      "name": "size",
      "schema": {
       "type": "integer",
       "default": 10
      }
     },
     {
      "in": "query",
      "name": "tag",
      "schema": {
       "type": "string"
      }
     },
     {
      "in": "query",
      "name": "search",
      "schema": {
       "type": "string"
      }
     }
    ],
    "responses": {
     "200": {
      "description": "A page of posts"
     },
     "400": {
      "description": "tag or search is not a single string"
     }
    }
   },
   "post": {
    "summary": "Create a post",
    "tags": [
     "Posts"
    ],
    "security": [
     {
      "bearerAuth": []
     }
    ],
    "requestBody": {
     "required": true,
     "content": {
      "application/json": {
       "schema": {
        "type": "object",
        "required": [
         "title",
         "body"
        ],
        "properties": {
         "title": {
          "type": "string"
         },
         "body": {
          "type": "string"
         },
         "tags": {
          "type": "array",
          "items": {
           "type": "string"
          }
         }
        }
       },
       "example": {
        "title": "My first post",
        "body": "Written from the browser demo.",
        "tags": [
         "Demo"
        ]
       }
      }
     }
    },
    "responses": {
     "201": {
      "description": "Post created"
     }
    }
   }
  },
  "/api/posts/{id}": {
   "parameters": [
    {
     "in": "path",
     "name": "id",
     "required": true,
     "schema": {
      "type": "string"
     }
    }
   ],
   "get": {
    "summary": "Get a single post (including its full comment thread)",
    "tags": [
     "Posts"
    ],
    "responses": {
     "200": {
      "description": "The post"
     },
     "404": {
      "description": "Not found"
     }
    }
   },
   "put": {
    "summary": "Update a post (author only)",
    "tags": [
     "Posts"
    ],
    "security": [
     {
      "bearerAuth": []
     }
    ],
    "requestBody": {
     "content": {
      "application/json": {
       "schema": {
        "type": "object",
        "properties": {
         "title": {
          "type": "string"
         },
         "body": {
          "type": "string"
         },
         "tags": {
          "type": "array",
          "items": {
           "type": "string"
          }
         }
        }
       },
       "example": {
        "title": "Choosing a database, revised"
       }
      }
     }
    },
    "responses": {
     "200": {
      "description": "Updated post"
     },
     "403": {
      "description": "Not the post's author"
     }
    }
   },
   "delete": {
    "summary": "Delete a post (author only)",
    "tags": [
     "Posts"
    ],
    "security": [
     {
      "bearerAuth": []
     }
    ],
    "responses": {
     "204": {
      "description": "Deleted"
     },
     "403": {
      "description": "Not the post's author"
     }
    }
   }
  },
  "/api/posts/{id}/comments": {
   "parameters": [
    {
     "in": "path",
     "name": "id",
     "required": true,
     "schema": {
      "type": "string"
     }
    }
   ],
   "post": {
    "summary": "Add a comment to a post",
    "tags": [
     "Comments"
    ],
    "security": [
     {
      "bearerAuth": []
     }
    ],
    "requestBody": {
     "required": true,
     "content": {
      "application/json": {
       "schema": {
        "type": "object",
        "required": [
         "body"
        ],
        "properties": {
         "body": {
          "type": "string"
         }
        }
       },
       "example": {
        "body": "Nice and clear."
       }
      }
     }
    },
    "responses": {
     "201": {
      "description": "Comment added"
     }
    }
   }
  },
  "/api/posts/{id}/comments/{commentId}": {
   "parameters": [
    {
     "in": "path",
     "name": "id",
     "required": true,
     "schema": {
      "type": "string"
     }
    },
    {
     "in": "path",
     "name": "commentId",
     "required": true,
     "schema": {
      "type": "string"
     }
    }
   ],
   "delete": {
    "summary": "Delete a comment (comment author only)",
    "tags": [
     "Comments"
    ],
    "security": [
     {
      "bearerAuth": []
     }
    ],
    "responses": {
     "204": {
      "description": "Deleted"
     },
     "403": {
      "description": "Not the comment's author"
     }
    }
   }
  },
  "/api/posts/{id}/comments/{commentId}/replies": {
   "parameters": [
    {
     "in": "path",
     "name": "id",
     "required": true,
     "schema": {
      "type": "string"
     }
    },
    {
     "in": "path",
     "name": "commentId",
     "required": true,
     "schema": {
      "type": "string"
     }
    }
   ],
   "post": {
    "summary": "Reply to a comment",
    "tags": [
     "Comments"
    ],
    "security": [
     {
      "bearerAuth": []
     }
    ],
    "requestBody": {
     "required": true,
     "content": {
      "application/json": {
       "schema": {
        "type": "object",
        "required": [
         "body"
        ],
        "properties": {
         "body": {
          "type": "string"
         }
        }
       },
       "example": {
        "body": "Agreed."
       }
      }
     }
    },
    "responses": {
     "201": {
      "description": "Reply added"
     }
    }
   }
  },
  "/api/auth/register": {
   "post": {
    "summary": "Register a new user",
    "tags": [
     "Auth"
    ],
    "requestBody": {
     "required": true,
     "content": {
      "application/json": {
       "schema": {
        "type": "object",
        "required": [
         "username",
         "email",
         "password"
        ],
        "properties": {
         "username": {
          "type": "string"
         },
         "email": {
          "type": "string"
         },
         "password": {
          "type": "string"
         }
        }
       },
       "example": {
        "username": "newperson",
        "email": "new@example.com",
        "password": "secret1"
       }
      }
     }
    },
    "responses": {
     "201": {
      "description": "User created",
      "returns a JWT": null
     }
    }
   }
  },
  "/api/auth/login": {
   "post": {
    "summary": "Log in and receive a JWT",
    "tags": [
     "Auth"
    ],
    "requestBody": {
     "required": true,
     "content": {
      "application/json": {
       "schema": {
        "type": "object",
        "required": [
         "username",
         "password"
        ],
        "properties": {
         "username": {
          "type": "string"
         },
         "password": {
          "type": "string"
         }
        }
       },
       "example": {
        "username": "mia",
        "password": "browser-demo"
       }
      }
     }
    },
    "responses": {
     "200": {
      "description": "Returns a JWT"
     },
     "401": {
      "description": "Invalid credentials"
     }
    }
   }
  }
 },
 "tags": []
};
