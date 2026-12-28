//! Tests of the git adapter against real repositories, one module per
//! capability, linked once for the reason `crates/cli/tests/cli/main.rs` gives.

mod conflicts;
mod files;
mod github;
mod inspect;
mod interdiff;
mod items;
mod merge;
mod modules;
mod staging;
mod triage;
