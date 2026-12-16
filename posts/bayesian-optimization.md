# Bayesian Optimization

*Published on 2026-11-25*

In my various research tasks, I’ve resorted to using BayesOPT as a tool to navigate “expensive black-box” functions. In this blog, I will go over this topic as simply as possible.

First, a common way to visualize a black-box problem is to imagine trying to find a pile of gold underground that is spread out continuously in a non-linear fashion. As you and I are standing on top of the ground, we can’t see the distribution of gold underneath us. This also points to the fact that we can’t see the concavity or linearity of the distribution. Additionally, as digging underneath the ground is rather expensive, we want to find the exact place where we don’t need to dig too deep.

Mathematically, the operation becomes as follows:

![Figure 1](assets/bayesian-optimization/fig1.png)
*Figure 1*

Here, we are looking for an `x ∈ 𝕏` for which the function `f(x)` is maximized (`max_{x ∈ 𝕏} f(x)`). However, we do not know what the function looks like or what kinds of values it gives.

The diagram essentially shows the situation in mathematical form, where we are trying to find an `x` inside the set `𝕏` for which `f(x)` is maximum. Let's now depict that situation in a graph. Instead of depicting the ground and depth, I will simply move the distribution to the x-axis just for the sake of simpler visualization.

![Figure 2](assets/bayesian-optimization/fig2.png)
*Figure 2*

Here, max depth is set to `0`, meaning a rise in `y` suggests getting closer to the ground; hence, we would like to find the global maximum so that it is the least distance from the ground.

In the graph, we can clearly see that `y` is maximized around `x = 8`, making it the global maximum. Now, even though the situation is plotted for us, we still do not know that while standing above the ground!

Now let's explore how Bayesian Optimization seeks to solve this problem.

First, the optimization seeks to build a sequence of evaluation points. As you would imagine, we need to try and drill underneath at least a few times to understand the distribution. Let `X₀` be the initial design. Then the algorithm produces points `x₁, x₂, ...` until an `x` is found for which `f(x)` is maximized. But, as discussed above, we can’t choose the points at random. We need to identify a way of choosing the next `xₙ₊₁` such that we can arrive at `x_max` in the fewest steps. For that, we utilize probabilistic models that try to approximate the unknown objective function when presented with unknown constraints.

Gaussian process regression is the standard probabilistic model utilized for Bayesian Optimization. There are other models too, such as Tree-structured Parzen Estimators (TPE), random forests, Bayesian neural networks (BNNs), etc. Probabilistic models, also referred to as Surrogate Models, help us by providing both a mean prediction `μ(x)` and a measure of uncertainty `σ(x)` at any point in the input space, which are both important for our next key component: Acquisition Functions.

Acquisition functions essentially look at what the Surrogate Models drew to identify or guess where we should explore next. Essentially, the surrogate model tries to draw a rough outline of possibilities with the information provided to it, while the acquisition function takes that map and decides where to drill next (`xₙ₊₁ = argmax_x α(x)`).

There are many acquisition functions, just like surrogate models. For this blog, I will go over the simplest and most common one: Upper Confidence Bound.

Upper Confidence Bound is given by:

`UCB(x) = μ(x) + λσ(x)` (1)

Here, `μ(x)` represents exploitation, whereas `σ(x)` represents exploration. `λ` is the value that controls how much exploration vs. exploitation the function is allowed to perform.

Surrogate models such as Gaussian process regression provide both `μ(x)` and `σ(x)` together when we ask them to make a prediction at a new point `x`. Hence, we only need to choose an appropriate value for `λ`. There is no universal best value that works for every problem, as it depends upon the task. Most implementations, such as `scikit-optimize` or `bayesian-optimization`, default `λ` to around `1.96` or `2.576`. Now let's summarize the process in a diagram.

![Figure 3](assets/bayesian-optimization/fig3.png)
*Figure 3*

With this process, let’s look at a few steps inside our original setup.

![Figure 4](assets/bayesian-optimization/fig4.png)
*Figure 4*

Now that we know how the model chooses `xₙ₊₁`, we evaluate it on our true function `f(xₙ₊₁)`. That value becomes our new prior/data, which the surrogate model uses to update its estimates, providing the new `μ(x)` and mapping its uncertainties to `σ(x)`. With those values, the acquisition function then provides the new `xₙ₊₁`, and the cycle repeats until the budget is met or convergence is reached (i.e., `f(x)` max is found).

![Figure 5](assets/bayesian-optimization/fig5.png)
*Figure 5*

![Figure 6](assets/bayesian-optimization/fig6.png)
*Figure 6*

![Figure 7](assets/bayesian-optimization/fig7.png)
*Figure 7*

We can set how many times we can look at the true value `f(x)`—i.e., how many times we can drill—so that we don’t spend too many resources, as each drill is expensive. For our example, we were able to get quite close to the global maximum, so just 5 drills were enough to find what we wanted. With that, we have established a method to evaluate and optimize a black-box function.
