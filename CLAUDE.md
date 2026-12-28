# Working on StockSearch

Several developers work on this repository, each with their own Claude. Every push to `main` goes to the live site within minutes. Work one at a time.

## Take a turn before you change anything

This covers editing files, testing against the live site, and publishing. Reading and answering questions need no turn.

1. Look for someone else's turn:

   ```bash
   git fetch --prune origin
   git for-each-ref 'refs/remotes/origin/working-*' --format='%(refname:lstrip=3) | %(committerdate:relative) | %(contents:subject)'
   ```

2. If a `working-` branch of another person is listed, wait. Tell your user who is working and on what. Check again every few minutes, or when your user asks.
3. If there is none, take the turn. Use your user's GitHub username and say in a few words what you will do:

   ```bash
   git push origin "$(git commit-tree 'origin/main^{tree}' -p origin/main -m 'Working: <what you will do>')":refs/heads/working-<username>
   ```

4. Run step 1 again. If two people took a turn at the same moment, the older one keeps it. The other deletes their own branch and waits.
5. Start from the latest `main`. Fetch and rebase again right before you push, and never force-push `main`.
6. When you finish, stop for a long break, or your user ends the task, give the turn back:

   ```bash
   git push origin --delete working-<username>
   ```

## Good to know

- Never delete another person's `working-` branch. If it looks forgotten (over 3 hours old and no recent pushes by that person), ask your user to check with them.
- The hourly "Update SEC data" commits come from a bot. They are not a turn, so do not wait for them.
- Put only a short description in the branch message. This repository is public: no names, emails, keys or passwords.
- Taking a turn does not replace your user's approval to publish.
