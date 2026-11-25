# Bayesian Optimization

*Published on 2026-11-25*

In my various research tasks, I’ve resorted to using BayesOPT as a tool to navigate “expensive black box” functions. In this blog, I will go over this topic as simply as possible.

First, a common way to visualize a black box problem is to imagine trying to find a pile of gold underground that is spread out continuously in a non-linear fashion. As you and I are standing on top of the ground, we can’t see the distribution of gold underneath us. This also points to the fact that we can’t see concavity or linearity of the distribution. Additionally, as digging underneath the ground is rather expensive, we want to find the exact place where we don’t need to dig too deep.

Mathematically, the operation becomes as follows:

![Figure 1](assets/bayesian-optimization/fig1.png)
*Figure 1*

Here, we are looking for such an x subset of X for which the function f(x) is maximum. However, we do not know what the function looks like or what kinds of values it gives.

The diagram essentially is showing the situation in the mathematical form where we are trying to find an x which is inside the set X for which f(x) is maximum. Let's now depict that situation in a graph. Instead of depicting the ground and depth, I will simply move the distribution to the X-axis just for the sake of simpler visualization.

![Figure 2](assets/bayesian-optimization/fig2.png)
*Figure 2*

Here max depth is set to 0, meaning the rise in y value suggests getting closer to the ground; hence we would like to find the global maximum so that it would be the least distance from the ground.

In the graph we can clearly see that y is max around x=8, making it the global maximum. Now even though the situation is plotted for us, we still do not know that being above the ground!

Now let's explore how Bayesian Optimization seeks to solve this problem.

First, the optimization seeks to build a sequence of evaluation points. As you would imagine, we need to try and drill underneath at least a few times to understand the distribution. Assume, X0 be the initial design. Then the algorithm produces points x1, x2, .. until such an x is found for which f(x) is maximum. But, as discussed above, we can’t choose the points at random. We need to identify a way of choosing the next xn+1 such that we can arrive at the xmax with the least steps. For that we utilize probabilistic models that try to draw the unknown objective function when presented with unknown constraints.

Gaussian process regression is the standard probabilistic model that is utilized for Bayesian Optimization. There are other models too such as, Tree-structured Parzen Estimators (TPE), random forests, Bayesian neural networks (BNNs), etc. Probabilistic models also referred as Surrogate Models help us by providing both mean prediction and a measure of uncertainty at any point in the input space, which are both important for our next important part: Acquisition Functions.

Acquisitions functions essentially look at what the Surrogate Models drew to then identify or guess where we should explore next. Essentially, the surrogate model tries to draw a rough outline of possibility with the information provided to it, while the acquisition function takes that map and decides where to drill next.

There are just many acquisition functions just like the surrogate models. For this blog I will go over the simplest and the most common, Upper Confidence Bound.

Upper confidence bound is given by:

`UCB(x) = μ(x) + λσ(x)` (1)

Here, μ(x) is exploitation whereas σ(x) is exploration. Lamda is the value that controls how much exploration vs exploitation the function is allowed to perform.

Surrogate models such as Gaussian process regression provide both μ(x) and σ(x) together when we ask it to make a prediction at a new point x. Hence, we only need to add an appropriate value for lamda. There is no universal best that works for every problem hence it depends upon the task. Most default values of scikit-optimize or bayseian-optimization default the value around 1.96 or 2.576. Now let's sum the process in a diagram.

![Figure 3](assets/bayesian-optimization/fig3.png)
*Figure 3*

With this process let’s look for a few steps inside our original setup.

![Figure 4](assets/bayesian-optimization/fig4.png)
*Figure 4*

Now that we know how the model chooses xn+1, we evaluate it on our true function f(xn+1). The value becomes our new prior/data which the surrogate model evaluates to best estimates and provides the new μ(x) and maps its uncertainties to σ(x). With those values, the Acquisition function then provides the new xn+1 and the cycle repeats until the budget is met, or convergence is reached (i.e f(x) max is found).

![Figure 5](assets/bayesian-optimization/fig5.png)
*Figure 5*

![Figure 6](assets/bayesian-optimization/fig6.png)
*Figure 6*

![Figure 7](assets/bayesian-optimization/fig7.png)
*Figure 7*

We can set how many times we can look at the true value f(x), i.e how many times we can drill, so that we don’t spend too many resources as each drill is expensive. For our example we were able to point out get quite close to the global maximum hence just 5 dills were enough to find what we wanted to. With that we have established a method to evaluate and optimize black-box function.
