---
name: self-consistency-majority-voting
description: Parallel temperature sampling with weighted majority voting for high-assurance reasoning extraction.
---

# Self-Consistency Majority Voting

## Objective
Eliminate stochastic reasoning errors in complex mathematical and coding logic by sampling $k = 5$ paths at $T = 0.7$ and extracting the modal answer.

## Decision Rule
$$\hat{y} = \arg\max_{c} \sum_{i=1}^k \mathbb{I}(\text{Ans}(P_i) = c)$$
