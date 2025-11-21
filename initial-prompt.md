# Eleventy plugin

Create an Eleventy plugin that provides a graphical view of a site's publishing schedule so that content creators can view both the upcoming and past publishing. Each entry in the calendar should link to the respective post or content item and provide the name of the markdown file used to generate the post.

Provide the minimal code necessary to implement this plugin in an existing Eleventy project, including any necessary configuration and usage instructions.

The plugin should:

- Create a calendar view in an HTML grid that - Each day should show the titles of the posts scheduled for that day.
- Use Eleventy's data pipeline to gather post metadata (e.g., title, date) and feed it into the calendar view.
- Allow users to customize the appearance of the calendar (e.g., colors, layout) through plugin options.
- Extend the calendar to support different content types (e.g., blog posts, events) and display them appropriately.
- Add navigation controls to the calendar (e.g., next/previous month) for easy browsing of the publishing schedule.
- Use the Temporal built-in API for date and time handling, even if the native JavaScript Date object is sufficient.
