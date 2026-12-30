# Q

An independent, interactive reference for electronic music, live audiovisual work and media art. The network links organisations, people, studios and releases through published credits. Editorial leads are kept separate from documented relationships.

- **Map** — select any point or line, rotate and zoom, or follow the sources for a connection.
- **Index** — search, filter by place, category and tags, and sort by name, place or connections.
- **People** — search by name or alias, trace public credits from a person or institution, or find documented paths between two entries. Shared credits do not imply a personal acquaintance.
- **Trash** — move or restore an organisation together with its calls, access routes, funding and calendar in every view. Expand the counts to see what is included. Joint projects follow their lead programme. Independent external schemes and individual connections can be hidden separately. Older per-row choices are grouped on read, and duplicate moves are cleared together on restore. Changes sync across tabs within the same browser profile. The public data, KML and other visitors’ views stay unchanged.
- **Funding** — distinguish fees and grants, production partnerships, operating support, submission conditions and independent funding options.
- **Access** — compare open calls, conference submissions, album and demo policies, mix and radio routes, and booking contacts.
- **Timeline** — browse 2027 and 2028. Editorial reminders are distinguished from official dates.

Directory updated on 30 December 2026. Check the linked organisers for current eligibility, deadlines and artist representation. This directory has no affiliation with the listed organisations.

The site is static. Open `index.html` in a modern browser. No API keys, build step or third-party scripts are required.


## Data

`directory.js` contains the source registry, profiles, connections, support, submission routes and calendar. Each assertion is linked to a primary record or credited report. An edge marked `~` is an editorial comparison and is excluded from path finding. Follow individual sources to verify current terms. Dates in the calendar are recorded in local time. `Review` rows are editorial reminders. Application windows with known dates are checked against the browser clock. The entries are a curated snapshot, with no automatic scraping or live roster sync.

## Geography

Map draws a local orthographic projection of the 1:110m Natural Earth country dataset (public domain). Credits are grouped at city / country level. Selected venues include public addresses for Google Maps searches. The Google Maps iframe loads on demand. The alternate Network view shows individual credits. Q.kml is a static export for Google Earth or My Maps. Its coordinates are approximate, including public venues, and are unsuitable for navigation. An artist's activity region does not identify a private address.

- [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)
- [Country polygons](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson)

## Opportunities

In Calls, compare doctoral funding, research jobs, postdoctoral appointments, artist residencies and grants. Records distinguish application deadlines, appointments that can close early, enquiries, past calls, and cancellations. The date display uses the stated source time zone when available. Support is itemised by type. Production budgets, studio access, fee waivers and salaries are separate forms of support. Academic job listings and open calls are reviewed manually. Check the original notice before committing to a submission.

## Map controls and source data

The globe opens with northern Europe, Japan and North America in view. Select a point or a name to read its profile. Select an arc to see the connection or the individual records grouped along it. The minus control collapses the reader, and the close control returns to the map. Names hides or restores point labels. Network places each entry separately. Select Map to return to the raised surface. The Calls reader opens with the relevant application round, including eligibility and funding.

Positions use WGS 84 geodetic coordinates with semi-major axis 6,378,137 m and inverse flattening 298.257223563. The map adds bilinearly interpolated EGM96 heights along the ellipsoid normal. Only the geoid heights are amplified, at a fixed factor of 5,000. A Gaussian filter (approx. 2.35° standard deviation) and 2° sampling suppress high-frequency artifacts before exaggeration. An angular outline approximates the projected limb. This is a visualization of a gravity reference surface. It does not describe mountain or seabed terrain.

- [WGS 84 and Earth gravitational models](https://earth-info.nga.mil/index.php?action=wgs84&dir=wgs84)
- [RTKLIB EGM96 1° grid](https://github.com/tomojitakasu/RTKLIB/blob/master/src/geoid.c). Attribution and redistribution terms are in `geoid.js`. Heights stored in centimetres.
- [NASA SVS, The Geoid](https://science.nasa.gov/svs/the-geoid/) is a visual reference using a different gravity model (GOCO06s).
