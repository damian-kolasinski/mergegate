//! Tests of the `mg` binary against real hubs, one module per command or flow.
//! They are one test target on purpose: each target links the whole hub
//! again, and cargo runs targets one after another, so a file directly under
//! `tests/` would cost every change a link and the suite its parallelism.

mod abandon;
mod alias;
mod attach;
mod budgets;
mod conflicts;
mod connect;
mod contract;
mod diagnostics;
mod doctor;
mod event_log;
mod events;
mod external;
mod feedback;
mod github;
mod guide;
mod hub;
mod interdiff;
mod judge;
mod lang;
mod lang_release;
mod merge;
mod priority;
mod project;
mod remap;
mod reply;
mod resume;
mod review;
mod review_time;
mod rules;
mod skill;
mod stack;
mod submit;
mod ui;
mod upgrade;
mod wake;
