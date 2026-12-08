# ChemsIQ admin panel

Run `npm ci` and `npm start` from this folder. With the default port, open [ChemsIQ Admin](http://localhost:5000/admin). In a deployment of this backend, the panel uses the same host and the `/admin` path.

The backend reads its MongoDB, authentication, and image storage settings from the environment or the project's `.env` file. Use your ChemsIQ email and password to sign in. To grant admin access to an existing ChemsIQ account from a trusted machine with database access, run:

```sh
npm run admin:grant -- email@example.com
```

## Publishing

Create a category if you need one, then open **Articles** and create a **Draft**. Edit the saved draft and use **Publish** when it is ready. **Unpublish** moves an article back to drafts. Set the publication status to **Archived** to remove an article from the public feed while retaining it in the panel.

Imported articles awaiting review are listed under **Review queue**. **Approve and publish** publishes the saved article. **Reject** archives it.

The panel also manages categories, topics, category hubs, molecules, quizzes, vintage archive entries, and images. The account directory shows existing users and roles. Quizzes appear in the app when active, and vintage entries appear when published.
