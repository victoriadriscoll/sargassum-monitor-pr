// Every file in this folder is one processed flight. The ground station adds a file per flight.
const files = import.meta.glob('./*.json', { eager: true, import: 'default' });

export default Object.values(files).sort((a, b) =>
  b.survey_timestamp.localeCompare(a.survey_timestamp)
);
