# classroom-frontend

<div align="center" style="margin: 30px;">
    <a href="https://refine.dev">
    <img alt="refine logo" src="https://refine.ams3.cdn.digitaloceanspaces.com/readme/refine-readme-banner.png">
    </a>
</div>
<br/>

This [Refine](https://github.com/refinedev/refine) project was generated with [create refine-app](https://github.com/refinedev/refine/tree/master/packages/create-refine-app).

## Getting Started

A React Framework for building internal tools, admin panels, dashboards & B2B apps with unmatched flexibility ✨

Refine's hooks and components simplifies the development process and eliminates the repetitive tasks by providing industry-standard solutions for crucial aspects of a project, including authentication, access control, routing, networking, state management, and i18n.

## Available Scripts

## Access Levels

- **Admin:** manage user roles, create and review departments, subjects, and classes; view system-wide stats.
- **Teacher:** create classes assigned to themselves, manage their class materials, and view their own classes and teaching details.
- **Student:** browse active classes, join with an invite code, and view their own enrollments and class materials.

Public registration always creates student accounts. Admins can assign roles from the Users page. Assign the initial admin role through a trusted database operator before using that page.

Teachers can post written lessons or announcements and attach pasted/uploaded images, PDFs, and common office documents. Students must be enrolled to view a class's materials. File uploads use the configured unsigned Cloudinary preset; allow the listed document and image formats in that preset.

After pulling the backend change, apply the new schema with `npm run db:migrate` from `classroom-backend`.

For production deployments where the frontend and backend use different domains, set the backend `FRONTEND_URL` to the exact HTTPS frontend origin and set the frontend `VITE_BACKEND_BASE_URL` to the backend API base URL. The backend uses cross-site secure cookies for HTTPS frontends. After changing auth configuration, redeploy the backend and sign in again. Some browsers block cross-site cookies regardless of this setting; use a shared custom domain or frontend reverse proxy if sessions still fail.

### Running the development server.

```bash
    npm run dev
```

### Building for production.

```bash
    npm run build
```

### Running the production server.

```bash
    npm run start
```

## Learn More

To learn more about **Refine**, please check out the [Documentation](https://refine.dev/docs)

- **REST Data Provider** [Docs](https://refine.dev/docs/core/providers/data-provider/#overview)
- **shadcn/ui** [Docs](https://refine.dev/docs/guides-concepts/general-concepts/#headless-concept)
- **React Router** [Docs](https://refine.dev/docs/core/providers/router-provider/)

## License

MIT
