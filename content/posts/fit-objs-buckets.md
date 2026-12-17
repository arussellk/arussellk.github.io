---
title: Fitting Objects into Buckets; different approaches to an NP-hard problem
isFitApp: true
---

# Background

Inspired by a tricky problem I ran into at work, I wrote this page to visually demonstrate
how I framed the problem and approached finding solutions.
The
[full code](https://github.com/arussellk/fit-objs-buckets)
shows how I set up the problem and divided responsibilities between
finding solutions (i.e., fits) and grading the fits.

The short version of the problem statement is:
Given a set of objects, find the best way to fill a set of buckets with target
attribute requirements.
An object in a bucket can contribute to zero or more requirements.

Important things:
- Having a separate grading function made it easy to implement a genetic algorithm
  to search the solution space and find a complete solution when the other greedy heuristics
  could not.
- I used a PRNG and controlled the source of randomness throughout my tests and implementations,
  which made it easy to have stable tests.

# Example

Below is an example problem statement (`Bucket`s and `Object`s),
four candidate solutions (`Fit`s),
and information about each solution.

<div id="app-root"></div>
